(function () {
  'use strict';

  if (!window.LOOT_DATA) {
    document.getElementById('sections').textContent = '数据加载失败，请确认 assets/js/data.js 存在。';
    return;
  }

  var PROFILE_KEY = 'jx3loot_profiles';
  var ACTIVE_COOKIE_KEY = 'jx3loot_active';
  var LEGACY_OWNED_KEY = 'jx3loot_owned';
  var LEGACY_NOTES_KEY = 'jx3loot_notes';
  var OVERRIDE_KEY = 'jx3loot_merged_overrides';
  var COOKIE_DAYS = 365;

  var SECTS = ['七秀', '万灵', '万花', '丐帮', '五毒', '凌雪', '刀宗', '唐门', '天策', '少林', '无相', '明教', '段氏', '纯阳', '苍云', '药宗', '蓬莱', '藏剑', '衍天', '长歌', '霸刀'];
  var SERVERS = ['飞龙在天', '天鹅坪', '破阵子', '眉间雪', '山海相逢', '蝶恋花', '剑胆琴心', '斗转星移', '乾坤一掷', '九天', '长安城', '龙争虎斗', '唯我独尊', '梦江南', '绝代天骄', '幽月轮'];

  var state = {
    profiles: null,
    owned: {},
    notes: {},
    query: '',
    quick: 'all',
    part: 'all',
    collapsedSections: new Set(),
    collapsedGroups: new Set(),
    filtering: false,
    editingRoleId: null,
    formSect: '',
    mergedOverrides: {},
    pendingMergedId: null,
    mergedGroups: {}
  };

  var els = {
    sections: document.getElementById('sections'),
    toc: document.getElementById('toc'),
    partFilters: document.getElementById('partFilters'),
    search: document.getElementById('searchInput'),
    clearSearch: document.getElementById('clearSearchBtn'),
    resultHint: document.getElementById('resultHint'),
    emptyState: document.getElementById('emptyState'),
    progressFill: document.getElementById('progressFill'),
    progressLabel: document.getElementById('progressLabel'),
    sourceNote: document.getElementById('sourceNote'),
    lead: document.getElementById('leadText'),
    toast: document.getElementById('toast'),
    toggleAllBtn: document.getElementById('toggleAllBtn'),
    exportBtn: document.getElementById('exportDataBtn'),
    importBtn: document.getElementById('importDataBtn'),
    importFile: document.getElementById('importFileInput'),
    roleSwitcherBtn: document.getElementById('roleSwitcherBtn'),
    roleMenu: document.getElementById('roleMenu'),
    roleMenuList: document.getElementById('roleMenuList'),
    topRoleIcon: document.getElementById('topRoleIcon'),
    topRoleName: document.getElementById('topRoleName'),
    topRoleServer: document.getElementById('topRoleServer'),
    roleList: document.getElementById('roleList'),
    addRoleBtn: document.getElementById('addRoleBtn'),
    roleMenuAddBtn: document.getElementById('roleMenuAddBtn'),
    roleModal: document.getElementById('roleModal'),
    roleModalTitle: document.getElementById('roleModalTitle'),
    roleForm: document.getElementById('roleForm'),
    closeRoleModalBtn: document.getElementById('closeRoleModalBtn'),
    cancelRoleBtn: document.getElementById('cancelRoleBtn'),
    sectSelectBtn: document.getElementById('sectSelectBtn'),
    sectSelectIcon: document.getElementById('sectSelectIcon'),
    sectSelectLabel: document.getElementById('sectSelectLabel'),
    sectSelectMenu: document.getElementById('sectSelectMenu'),
    roleSect: document.getElementById('roleSect'),
    roleName: document.getElementById('roleName'),
    roleServer: document.getElementById('roleServer'),
    mergedModal: document.getElementById('mergedIdModal'),
    mergedModalTitle: document.getElementById('mergedIdModalTitle'),
    mergedForm: document.getElementById('mergedIdForm'),
    mergedName: document.getElementById('mergedIdName'),
    mergedCandidates: document.getElementById('mergedIdCandidates'),
    mergedInput: document.getElementById('mergedIdInput'),
    closeMergedBtn: document.getElementById('closeMergedIdModalBtn'),
    cancelMergedBtn: document.getElementById('cancelMergedIdBtn')
  };

  /* ---------- Utilities ---------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function nl2br(str) {
    return escapeHtml(str).replace(/\n/g, '<br>');
  }

  function highlight(str, query) {
    var safe = escapeHtml(str);
    if (!query) return safe;
    var q = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp(q, 'gi'), function (m) { return '<mark>' + m + '</mark>'; });
    } catch (e) {
      return safe;
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { els.toast.hidden = true; }, 1800);
  }

  function sectIcon(sect) {
    return 'assets/img/sects/' + encodeURIComponent(sect) + '.svg';
  }

  function readCookie(key) {
    try {
      var parts = document.cookie.split(';');
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (p.indexOf(key + '=') === 0) return decodeURIComponent(p.slice(key.length + 1));
      }
    } catch (e) { /* file:// or privacy mode */ }
    return null;
  }

  function writeCookie(key, value) {
    try {
      document.cookie = key + '=' + encodeURIComponent(value) + '; path=/; max-age=' + (COOKIE_DAYS * 86400) + '; SameSite=Lax';
    } catch (e) { /* ignore */ }
  }

  function readStore(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function writeStore(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* ---------- Merged ID helpers ---------- */
  function loadMergedOverrides() {
    var raw = readStore(OVERRIDE_KEY);
    if (!raw) return {};
    try {
      var obj = JSON.parse(raw);
      return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    } catch (e) { return {}; }
  }

  function saveMergedOverrides() {
    writeStore(OVERRIDE_KEY, JSON.stringify(state.mergedOverrides));
  }

  function isMergedId(value) {
    return /^\d+_\d+$/.test(String(value || ''));
  }

  function lookupCandidates(name) {
    var lookup = window.ITEM_LOOKUP;
    var found = lookup && lookup.items && lookup.items[name];
    if (!found || !found.length) return [];
    var seen = {};
    return found.filter(function (c) {
      if (!c.mergedId || seen[c.mergedId]) return false;
      seen[c.mergedId] = true;
      return true;
    });
  }

  function iconForMergedId(id) {
    var lookup = window.ITEM_LOOKUP;
    return lookup && lookup.icons ? lookup.icons[id] : null;
  }

  function applyMergedId(item) {
    var override = state.mergedOverrides[item.id];
    if (isMergedId(override)) {
      item.mergedId = override;
      item.mergedSource = 'manual';
    } else if (!isMergedId(item.mergedId)) {
      var candidates = lookupCandidates(item.name);
      if (candidates.length === 1) {
        item.mergedId = candidates[0].mergedId;
        item.mergedSource = 'auto';
      } else if (candidates.length > 1) {
        item.mergedId = '';
        item.idCandidates = candidates;
        item.mergedSource = 'conflict';
      } else {
        item.mergedId = '';
        item.idCandidates = [];
        item.mergedSource = 'unknown';
      }
    }
    if (isMergedId(item.mergedId) && !item.iconId) {
      item.iconId = iconForMergedId(item.mergedId);
    }
  }

  /* ---------- Profile normalization ---------- */
  function normalizeOwned(raw) {
    var out = {};
    function add(v) {
      var n = typeof v === 'number' ? v : parseInt(v, 10);
      if (!isNaN(n) && n > 0) out[n] = true;
    }
    if (!raw) return out;
    if (Array.isArray(raw)) raw.forEach(add);
    else if (typeof raw === 'object') Object.keys(raw).forEach(function (k) { if (raw[k]) add(k); });
    else if (typeof raw === 'string') raw.split(',').forEach(add);
    return out;
  }

  function normalizeNotes(raw) {
    var out = {};
    if (!raw) return out;
    var obj = raw;
    if (typeof raw === 'string') {
      try { obj = JSON.parse(raw); } catch (e) { return out; }
    }
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      Object.keys(obj).forEach(function (k) {
        var n = parseInt(k, 10);
        if (!isNaN(n) && n > 0 && obj[k] != null) out[n] = String(obj[k]);
      });
    }
    return out;
  }

  function newRole(sect, name, server) {
    return {
      id: 'role-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      sect: sect || '',
      name: name || '',
      server: server || '',
      owned: {},
      notes: {}
    };
  }

  function findRole(profiles, id) {
    if (!profiles || !Array.isArray(profiles.roles)) return null;
    for (var i = 0; i < profiles.roles.length; i++) {
      if (profiles.roles[i].id === id) return profiles.roles[i];
    }
    return null;
  }

  function currentRole() {
    return findRole(state.profiles, state.profiles.activeId) || state.profiles.roles[0];
  }

  function loadProfiles() {
    var raw = readStore(PROFILE_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.roles) && parsed.roles.length) {
          parsed.roles.forEach(function (role) {
            role.owned = normalizeOwned(role.owned);
            role.notes = normalizeNotes(role.notes);
            role.sect = role.sect || '';
            role.name = role.name || '';
            role.server = role.server || '';
            if (!role.id) role.id = newRole('', '', '').id;
          });
          if (!findRole(parsed, parsed.activeId)) parsed.activeId = parsed.roles[0].id;
          parsed.format = 'jx3-lootbook';
          parsed.version = 2;
          return parsed;
        }
      } catch (e) { /* fall through to migration */ }
    }

    /* Migrate legacy single-role data into a default role. */
    var legacyOwned = readStore(LEGACY_OWNED_KEY);
    var legacyNotes = readStore(LEGACY_NOTES_KEY);
    if (legacyOwned === null) legacyOwned = readCookie(LEGACY_OWNED_KEY);
    if (legacyNotes === null) legacyNotes = readCookie(LEGACY_NOTES_KEY);
    var role = newRole('', '默认角色', '');
    role.owned = normalizeOwned(legacyOwned);
    role.notes = normalizeNotes(legacyNotes);
    return { format: 'jx3-lootbook', version: 2, activeId: role.id, roles: [role] };
  }

  state.profiles = loadProfiles();
  state.mergedOverrides = loadMergedOverrides();
  var bootRole = currentRole();
  state.owned = bootRole.owned;
  state.notes = bootRole.notes;

  function saveProfiles() {
    writeStore(PROFILE_KEY, JSON.stringify(state.profiles));
    writeCookie(ACTIVE_COOKIE_KEY, state.profiles.activeId);
  }

  function saveOwned() { saveProfiles(); }
  function saveNotes() { saveProfiles(); }

  function activateRole(id) {
    var role = findRole(state.profiles, id);
    if (!role) return;
    state.profiles.activeId = id;
    state.owned = role.owned;
    state.notes = role.notes;
    expandOwnedGroups();
    saveProfiles();
    renderRoleUI();
    syncProgressUI();
    closeRoleMenu();
  }

  /* ---------- Manual data source (file only) ---------- */
  function manualEntries() {
    return window.MANUAL_LOOT_DATA || [];
  }

  function buildViewData() {
    var view = JSON.parse(JSON.stringify(window.LOOT_DATA));
    manualEntries().forEach(function (entry) {
      var version = entry.version || '手动添加';
      var groupTitle = entry.group || '未分类';
      var section = null;
      for (var i = 0; i < view.sections.length; i++) {
        if (view.sections[i].title === version) { section = view.sections[i]; break; }
      }
      if (!section) {
        section = { id: 'manual-' + String(version).replace(/[^\w\u4e00-\u9fa5]/g, ''), title: version, kind: 'manual', groups: [] };
        view.sections.push(section);
      }
      var group = null;
      for (var j = 0; j < section.groups.length; j++) {
        if (section.groups[j].title === groupTitle) { group = section.groups[j]; break; }
      }
      if (!group) {
        group = { id: section.id + '-g' + (section.groups.length + 1), title: groupTitle, items: [] };
        section.groups.push(group);
      }
      var item = Object.assign({}, entry.item || {}, { id: Number(entry.id), manual: true });
      if (isMergedId(entry.mergedId)) item.mergedId = entry.mergedId;
      if (!item.iconId && entry.iconId) item.iconId = entry.iconId;
      applyMergedId(item);
      group.items.push(item);
    });
    var all = [];
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(applyMergedId);
        all = all.concat(g.items);
      });
    });
    view.meta.counts.items = all.length;
    view.meta.counts.variants = all.filter(function (i) { return i.variant; }).length;
    view.meta.counts.starred = all.filter(function (i) { return i.star; }).length;
    view.meta.counts.sections = view.sections.length;
    return view;
  }

  var view = buildViewData();
  var itemIndex = {};
  var observer = null;

  function totalCount() { return view.meta.counts.items; }
  function buildIndex() {
    itemIndex = {};
    state.mergedGroups = {};
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(function (item) {
          itemIndex[item.id] = { item: item, group: g.title, section: s.title };
          var key = isMergedId(item.mergedId) ? item.mergedId : 'id:' + item.id;
          if (!state.mergedGroups[key]) state.mergedGroups[key] = [];
          state.mergedGroups[key].push(item.id);
        });
      });
    });
  }
  function findItem(id) { return itemIndex[id] ? itemIndex[id].item : null; }

  function ownedIdsFor(item) {
    if (!item) return [];
    var key = isMergedId(item.mergedId) ? item.mergedId : 'id:' + item.id;
    return (state.mergedGroups[key] || [item.id]).slice();
  }

  function expandOwnedGroups() {
    var expanded = {};
    Object.keys(state.owned).forEach(function (key) {
      var id = Number(key);
      if (!state.owned[key] || !itemIndex[id]) return;
      ownedIdsFor(itemIndex[id].item).forEach(function (related) { expanded[related] = true; });
    });
    state.owned = expanded;
    var role = currentRole();
    if (role) role.owned = expanded;
  }

  /* ---------- Rendering ---------- */
  function itemIconHtml(item) {
    if (item.iconId) {
      return '<a class="item-icon-link" href="https://www.jx3box.com/item/view/' + encodeURIComponent(item.mergedId) +
        '" target="_blank" rel="noopener noreferrer" title="在剑网3魔盒查看">' +
        '<img class="item-icon" src="https://icon.jx3box.com/icon/' + encodeURIComponent(item.iconId) +
        '.png" alt="" loading="lazy" onerror="this.classList.add(\'is-broken\');this.parentNode.classList.add(\'is-broken\')"></a>';
    }
    if (item.mergedSource === 'conflict' || item.mergedSource === 'unknown') {
      return '<button type="button" class="item-icon-missing" data-action="fill-merged" data-id="' + item.id +
        '" title="点击填写合表ID">?</button>';
    }
    return '<span class="item-icon-placeholder" title="暂无物品图标"></span>';
  }

  function itemNameHtml(item) {
    var html = itemIconHtml(item) + highlight(item.name, state.query);
    if (item.star) html += ' <span class="star" title="特效挂件">★</span>';
    if (item.variant) html += ' <span class="badge variant">改款</span>';
    if (item.manual) html += ' <span class="badge manual">手动</span>';
    if (item.mergedSource === 'conflict' || item.mergedSource === 'unknown') {
      html += ' <button type="button" class="badge needs-id" data-action="fill-merged" data-id="' + item.id +
        '">填写合表ID</button>';
    }
    return html;
  }

  function itemRow(item) {
    var owned = !!state.owned[item.id];
    return '<tr data-id="' + item.id + '" class="item-row' + (owned ? ' is-owned' : '') + '">' +
      '<td class="col-owned"><input type="checkbox" class="owned-check" data-id="' + item.id + '"' +
        (owned ? ' checked' : '') + ' aria-label="已获得：' + escapeHtml(item.name) + '"></td>' +
      '<td class="col-name"><span class="item-name">' + itemNameHtml(item) + '</span></td>' +
      '<td class="col-part">' + (item.part ? '<span class="part-tag">' + highlight(item.part, state.query) + '</span>' : '') + '</td>' +
      '<td class="col-boss">' + (item.boss ? highlight(item.boss, state.query) : '') + '</td>' +
      '<td class="col-note">' + (item.note ? '<span class="note-text">' + nl2br(item.note) + '</span>' : '') + '</td>' +
      '<td class="col-usernote"><input type="text" class="user-note-input" data-id="' + item.id +
        '" value="' + escapeHtml(state.notes[item.id] || '') + '" placeholder="我的备注" maxlength="200" aria-label="我的备注：' + escapeHtml(item.name) + '"></td>' +
    '</tr>';
  }

  function groupHtml(group) {
    return '<section class="group" id="' + escapeHtml(group.id) + '" data-group="' + escapeHtml(group.id) + '">' +
      '<div class="group-head">' +
        '<button type="button" class="group-toggle" aria-expanded="true">' +
          '<h3>' + highlight(group.title, state.query).replace(/\n/g, '<br>') + '</h3>' +
          '<span class="count">' + group.items.length + '</span>' +
          '<span class="chevron">⌄</span>' +
        '</button>' +
      '</div>' +
      '<div class="group-body">' +
        '<table class="item-table">' +
          '<thead><tr><th class="col-owned"></th><th class="col-name">特殊掉落</th><th class="col-part">部位</th><th class="col-boss">首领</th><th class="col-note">备注</th><th class="col-usernote">我的备注</th></tr></thead>' +
          '<tbody>' + group.items.map(itemRow).join('') + '</tbody>' +
        '</table>' +
      '</div>' +
    '</section>';
  }

  function render() {
    buildIndex();
    els.sections.innerHTML = view.sections.map(function (section) {
      var count = section.groups.reduce(function (n, g) { return n + g.items.length; }, 0);
      return '<section class="section" id="' + escapeHtml(section.id) + '" data-section="' + escapeHtml(section.id) + '">' +
        '<div class="section-title-row">' +
          '<h2>' + escapeHtml(section.title) + '</h2>' +
          '<span class="count">' + count + ' 件</span>' +
          '<button type="button" class="text-btn section-toggle" data-toggle-section="' + escapeHtml(section.id) + '">收起</button>' +
        '</div>' +
        '<div class="section-body">' + section.groups.map(groupHtml).join('') + '</div>' +
      '</section>';
    }).join('');

    els.toc.innerHTML = view.sections.map(function (section) {
      var count = section.groups.reduce(function (n, g) { return n + g.items.length; }, 0);
      return '<a href="#' + escapeHtml(section.id) + '" data-toc="' + escapeHtml(section.id) + '">' +
        '<span>' + escapeHtml(section.title) + '</span><span class="toc-count">' + count + '</span></a>';
    }).join('');

    var parts = {};
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(function (item) { if (item.part) parts[item.part] = true; });
      });
    });
    els.partFilters.innerHTML = Object.keys(parts).map(function (p) {
      return '<button class="chip" type="button" data-part="' + escapeHtml(p) + '">' + escapeHtml(p) + '</button>';
    }).join('');
    els.lead.textContent = '共 ' + totalCount() + ' 件挂件条目（含 ' + view.meta.counts.variants + ' 件改款）。勾选与我的备注按角色分别保存在本机，可导入导出。';
    els.sourceNote.textContent = '生成时间：' + view.meta.generated;
    updateProgress();
    restoreCollapse();
    setupScrollSpy();
  }

  function restoreCollapse() {
    els.sections.querySelectorAll('.group').forEach(function (g) {
      var collapsed = state.collapsedGroups.has(g.dataset.group);
      g.classList.toggle('collapsed', collapsed);
      g.querySelector('.group-toggle').setAttribute('aria-expanded', String(!collapsed));
    });
  }

  function updateProgress() {
    var total = Object.keys(state.mergedGroups).length || totalCount();
    var owned = 0;
    Object.keys(state.mergedGroups).forEach(function (key) {
      if (state.mergedGroups[key].some(function (id) { return state.owned[id]; })) owned++;
    });
    els.progressLabel.textContent = owned + ' / ' + total;
    els.progressFill.style.width = (total ? (owned / total) * 100 : 0) + '%';
  }

  /* ---------- Role UI ---------- */
  function roleLabel(role) {
    return (role.sect ? role.sect + '·' : '') + (role.name || '未命名角色');
  }

  function roleDisplayName(role) {
    return role.name || '未命名角色';
  }

  function renderRoleUI() {
    var active = currentRole();
    els.topRoleName.textContent = roleDisplayName(active);
    els.topRoleServer.textContent = active.server || '';
    if (active.sect) {
      els.topRoleIcon.src = sectIcon(active.sect);
      els.topRoleIcon.alt = active.sect;
      els.topRoleIcon.hidden = false;
    } else {
      els.topRoleIcon.hidden = true;
      els.topRoleIcon.removeAttribute('src');
    }

    els.roleList.innerHTML = state.profiles.roles.map(function (role) {
      var isActive = role.id === state.profiles.activeId;
      var icon = role.sect
        ? '<img src="' + sectIcon(role.sect) + '" alt="' + escapeHtml(role.sect) + '">'
        : '<span class="role-icon-placeholder"></span>';
      return '<div class="role-item' + (isActive ? ' is-active' : '') + '" data-role-id="' + escapeHtml(role.id) + '">' +
        icon +
        '<div class="ri-main" data-action="switch" title="切换到此角色：' + escapeHtml(roleLabel(role)) + '">' +
          '<div class="ri-name">' + escapeHtml(roleDisplayName(role)) + '</div>' +
          '<div class="ri-sub">' + escapeHtml(role.server || '未设置区服') + '</div>' +
        '</div>' +
        '<button class="text-btn" type="button" data-action="edit" aria-label="编辑角色">编辑</button>' +
        '<button class="text-btn danger" type="button" data-action="delete" aria-label="删除角色">删</button>' +
      '</div>';
    }).join('');

    els.roleMenuList.innerHTML = state.profiles.roles.map(function (role) {
      var isActive = role.id === state.profiles.activeId;
      var icon = role.sect
        ? '<img src="' + sectIcon(role.sect) + '" alt="' + escapeHtml(role.sect) + '">'
        : '<span class="role-icon-placeholder"></span>';
      return '<button type="button" class="role-menu-item' + (isActive ? ' is-current' : '') + '" data-menu-role="' + escapeHtml(role.id) + '" title="' + escapeHtml(roleLabel(role)) + '">' +
        icon +
        '<span class="rm-name">' + escapeHtml(roleDisplayName(role)) + '</span>' +
        '<span class="rm-server">' + escapeHtml(role.server || '') + '</span>' +
      '</button>';
    }).join('');
  }

  function closeRoleMenu() {
    els.roleMenu.hidden = true;
    els.roleSwitcherBtn.setAttribute('aria-expanded', 'false');
  }

  function setFormSect(sect) {
    state.formSect = sect || '';
    els.roleSect.value = state.formSect;
    if (state.formSect) {
      els.sectSelectIcon.src = sectIcon(state.formSect);
      els.sectSelectIcon.alt = state.formSect;
      els.sectSelectIcon.hidden = false;
      els.sectSelectLabel.textContent = state.formSect;
    } else {
      els.sectSelectIcon.hidden = true;
      els.sectSelectIcon.removeAttribute('src');
      els.sectSelectLabel.textContent = '请选择门派';
    }
    els.sectSelectMenu.hidden = true;
    els.sectSelectBtn.setAttribute('aria-expanded', 'false');
  }

  function openRoleForm(roleId) {
    state.editingRoleId = roleId || null;
    var role = roleId ? findRole(state.profiles, roleId) : null;
    els.roleModalTitle.textContent = role ? '编辑角色' : '新增角色';
    setFormSect(role ? role.sect : '');
    els.roleName.value = role ? role.name : '';
    els.roleServer.value = role ? role.server : '';
    els.roleModal.hidden = false;
  }

  function closeRoleForm() {
    els.roleModal.hidden = true;
    state.editingRoleId = null;
  }

  function deleteRole(id) {
    var roles = state.profiles.roles;
    if (roles.length <= 1) {
      showToast('至少需要保留一个角色');
      return;
    }
    var target = findRole(state.profiles, id);
    if (!target) return;
    if (!window.confirm('确定删除角色「' + roleLabel(target) + '」及其勾选与备注吗？此操作不可撤销。')) return;
    state.profiles.roles = roles.filter(function (r) { return r.id !== id; });
    if (state.profiles.activeId === id) {
      var next = state.profiles.roles[0];
      state.profiles.activeId = next.id;
      state.owned = next.owned;
      state.notes = next.notes;
    }
    expandOwnedGroups();
    saveProfiles();
    renderRoleUI();
    syncProgressUI();
    showToast('角色已删除');
  }

  /* ---------- Filtering ---------- */
  function itemMatches(item) {
    if (state.quick === 'star' && !item.star) return false;
    if (state.quick === 'variant' && !item.variant) return false;
    if (state.quick === 'missing' && state.owned[item.id]) return false;
    if (state.part !== 'all' && item.part !== state.part) return false;
    if (state.query) {
      var haystack = [item.name, item.boss, item.part, item.note, state.notes[item.id] || ''].join(' ').toLowerCase();
      if (haystack.indexOf(state.query.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function applyFilter() {
    state.filtering = !!(state.query || state.quick !== 'all' || state.part !== 'all');
    var visible = 0;
    els.sections.querySelectorAll('.section').forEach(function (secEl) {
      var secId = secEl.dataset.section;
      var secVisible = 0;
      secEl.querySelectorAll('.group').forEach(function (grpEl) {
        var grpVisible = 0;
        var sample = grpEl.querySelector('.item-row');
        var ctx = sample ? itemIndex[Number(sample.dataset.id)] : null;
        if (ctx) grpEl.querySelector('.group-toggle h3').innerHTML = highlight(ctx.group, state.query).replace(/\n/g, '<br>');
        grpEl.querySelectorAll('.item-row').forEach(function (row) {
          var item = findItem(Number(row.dataset.id));
          var match = item ? itemMatches(item) : false;
          row.classList.toggle('is-hidden', !match);
          if (item) row.querySelector('.item-name').innerHTML = itemNameHtml(item);
          if (match) grpVisible++;
        });
        grpEl.classList.toggle('is-hidden-group', grpVisible === 0);
        if (state.filtering && grpVisible > 0) grpEl.classList.remove('collapsed');
        secVisible += grpVisible;
      });
      secEl.classList.toggle('is-hidden-section', secVisible === 0);
      var body = secEl.querySelector('.section-body');
      var btn = secEl.querySelector('.section-toggle');
      if (state.filtering && secVisible > 0) {
        body.style.display = '';
        btn.textContent = '收起';
      } else if (!state.filtering && state.collapsedSections.has(secId)) {
        body.style.display = 'none';
        btn.textContent = '展开';
      } else {
        body.style.display = '';
        btn.textContent = '收起';
      }
      visible += secVisible;
    });

    els.emptyState.hidden = visible !== 0;
    els.resultHint.textContent = state.filtering ? ('匹配 ' + visible + ' / ' + totalCount() + ' 件') : '显示全部 ' + totalCount() + ' 件';
    els.clearSearch.hidden = !state.query;
  }

  /* ---------- Events: items ---------- */
  els.sections.addEventListener('change', function (event) {
    var cb = event.target;
    if (!cb.classList.contains('owned-check')) return;
    var id = Number(cb.dataset.id);
    var related = ownedIdsFor(findItem(id));
    related.forEach(function (relatedId) {
      if (cb.checked) state.owned[relatedId] = true;
      else delete state.owned[relatedId];
    });
    related.forEach(function (relatedId) {
      var row = els.sections.querySelector('.item-row[data-id="' + relatedId + '"]');
      var check = els.sections.querySelector('.owned-check[data-id="' + relatedId + '"]');
      if (row) row.classList.toggle('is-owned', cb.checked);
      if (check) check.checked = cb.checked;
    });
    saveOwned();
    updateProgress();
    if (state.quick === 'missing') applyFilter();
  });

  els.sections.addEventListener('input', function (event) {
    var input = event.target;
    if (!input.classList.contains('user-note-input')) return;
    var id = Number(input.dataset.id);
    var value = input.value.trim();
    if (value) state.notes[id] = value;
    else delete state.notes[id];
    clearTimeout(saveNotes.timer);
    saveNotes.timer = setTimeout(saveNotes, 200);
  });

  function syncProgressUI() {
    document.querySelectorAll('.owned-check').forEach(function (cb) {
      var checked = !!state.owned[Number(cb.dataset.id)];
      cb.checked = checked;
      cb.closest('tr').classList.toggle('is-owned', checked);
    });
    document.querySelectorAll('.user-note-input').forEach(function (input) {
      input.value = state.notes[Number(input.dataset.id)] || '';
    });
    updateProgress();
    applyFilter();
  }

  els.sections.addEventListener('click', function (event) {
    var fill = event.target.closest('[data-action="fill-merged"]');
    if (fill) {
      openMergedForm(Number(fill.dataset.id));
      return;
    }
    var toggle = event.target.closest('[data-toggle-section]');
    if (toggle) {
      var secId = toggle.dataset.toggleSection;
      var secEl = toggle.closest('.section');
      var body = secEl.querySelector('.section-body');
      var collapsed = body.style.display === 'none';
      body.style.display = collapsed ? '' : 'none';
      toggle.textContent = collapsed ? '收起' : '展开';
      if (collapsed) state.collapsedSections.delete(secId);
      else state.collapsedSections.add(secId);
      updateToggleAllLabel();
      return;
    }
    var head = event.target.closest('.group-toggle');
    if (head) {
      var group = head.closest('.group');
      var id = group.dataset.group;
      group.classList.toggle('collapsed');
      head.setAttribute('aria-expanded', String(!group.classList.contains('collapsed')));
      if (group.classList.contains('collapsed')) state.collapsedGroups.add(id);
      else state.collapsedGroups.delete(id);
      updateToggleAllLabel();
    }
  });

  /* ---------- Events: merged ID ---------- */
  function closeMergedForm() {
    els.mergedModal.hidden = true;
    state.pendingMergedId = null;
  }

  function openMergedForm(id) {
    var item = findItem(id);
    if (!item) return;
    state.pendingMergedId = id;
    els.mergedName.textContent = item.name;
    var candidates = item.idCandidates || [];
    if (candidates.length) {
      els.mergedCandidates.innerHTML = candidates.map(function (c) {
        var icon = iconForMergedId(c.mergedId);
        return '<button type="button" class="merged-candidate" data-merged="' + escapeHtml(c.mergedId) + '">' +
          (icon ? '<img src="https://icon.jx3box.com/icon/' + encodeURIComponent(icon) + '.png" alt="">' : '<span class="item-icon-placeholder"></span>') +
          '<span>' + escapeHtml(c.mergedId) + ' · ' + escapeHtml(c.source || 'item') + ' · ' + escapeHtml(String(c.uiId || '')) + '</span></button>';
      }).join('');
    } else {
      els.mergedCandidates.innerHTML = '<p class="merged-id-hint">接口未找到同名物品，请手动填写合表ID（形如 8_110）。</p>';
    }
    els.mergedInput.value = '';
    els.mergedModal.hidden = false;
    els.mergedInput.focus();
  }

  els.mergedCandidates.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-merged]');
    if (btn) {
      els.mergedInput.value = btn.dataset.merged;
      els.mergedInput.focus();
    }
  });

  els.mergedForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var id = state.pendingMergedId;
    var item = findItem(id);
    var value = els.mergedInput.value.trim();
    if (!item) return;
    if (!isMergedId(value)) { showToast('合表ID格式应为「数字_数字」'); return; }
    state.mergedOverrides[id] = value;
    saveMergedOverrides();
    item.mergedId = value;
    item.mergedSource = 'manual';
    item.iconId = iconForMergedId(value);
    delete item.idCandidates;
    closeMergedForm();
    render();
    buildIndex();
    expandOwnedGroups();
    saveOwned();
    applyFilter();
    showToast('合表ID已保存，同物品勾选已同步');
  });

  els.closeMergedBtn.addEventListener('click', closeMergedForm);
  els.cancelMergedBtn.addEventListener('click', closeMergedForm);
  els.mergedModal.addEventListener('click', function (event) {
    if (event.target === els.mergedModal) closeMergedForm();
  });

  /* ---------- Events: roles ---------- */
  els.roleSwitcherBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    var open = els.roleMenu.hidden;
    els.roleMenu.hidden = !open;
    els.roleSwitcherBtn.setAttribute('aria-expanded', String(open));
  });
  els.roleMenuList.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-menu-role]');
    if (btn) activateRole(btn.dataset.menuRole);
  });
  els.roleMenuAddBtn.addEventListener('click', function () {
    closeRoleMenu();
    openRoleForm(null);
  });
  els.addRoleBtn.addEventListener('click', function () { openRoleForm(null); });
  els.roleList.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-action]');
    var item = event.target.closest('[data-role-id]');
    if (!item) return;
    var id = item.dataset.roleId;
    if (!btn) { activateRole(id); return; }
    var action = btn.dataset.action;
    if (action === 'switch') activateRole(id);
    else if (action === 'edit') openRoleForm(id);
    else if (action === 'delete') deleteRole(id);
  });
  els.closeRoleModalBtn.addEventListener('click', closeRoleForm);
  els.cancelRoleBtn.addEventListener('click', closeRoleForm);
  els.roleModal.addEventListener('click', function (event) {
    if (event.target === els.roleModal) closeRoleForm();
  });

  els.sectSelectBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    var open = els.sectSelectMenu.hidden;
    els.sectSelectMenu.hidden = !open;
    els.sectSelectBtn.setAttribute('aria-expanded', String(open));
  });
  els.sectSelectMenu.innerHTML = SECTS.map(function (sect) {
    return '<button type="button" class="sect-option" data-sect="' + escapeHtml(sect) + '">' +
      '<img src="' + sectIcon(sect) + '" alt="' + escapeHtml(sect) + '">' +
      '<span>' + escapeHtml(sect) + '</span></button>';
  }).join('');
  els.sectSelectMenu.addEventListener('click', function (event) {
    var opt = event.target.closest('[data-sect]');
    if (opt) setFormSect(opt.dataset.sect);
  });
  els.roleServer.innerHTML = SERVERS.map(function (server) {
    return '<option value="' + escapeHtml(server) + '">' + escapeHtml(server) + '</option>';
  }).join('');

  els.roleForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var sect = state.formSect;
    var name = els.roleName.value.trim();
    var server = els.roleServer.value;
    if (!sect) { showToast('请选择门派'); return; }
    if (!name) { showToast('请填写角色名'); return; }
    if (!server) { showToast('请选择区服'); return; }
    var isEdit = !!state.editingRoleId;
    if (isEdit) {
      var role = findRole(state.profiles, state.editingRoleId);
      if (role) { role.sect = sect; role.name = name; role.server = server; }
    } else {
      var created = newRole(sect, name, server);
      state.profiles.roles.push(created);
      state.profiles.activeId = created.id;
      state.owned = created.owned;
      state.notes = created.notes;
    }
    expandOwnedGroups();
    saveProfiles();
    renderRoleUI();
    syncProgressUI();
    closeRoleForm();
    showToast(isEdit ? '角色已更新' : '角色已添加');
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('#roleSwitcher')) closeRoleMenu();
    if (!event.target.closest('.sect-select')) {
      els.sectSelectMenu.hidden = true;
      els.sectSelectBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Events: filters ---------- */
  els.search.addEventListener('input', function () {
    state.query = els.search.value.trim();
    applyFilter();
  });
  els.clearSearch.addEventListener('click', function () {
    els.search.value = '';
    state.query = '';
    applyFilter();
    els.search.focus();
  });
  document.getElementById('quickFilters').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-filter]');
    if (!btn) return;
    state.quick = btn.dataset.filter;
    this.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-active', c === btn); });
    applyFilter();
  });
  els.partFilters.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-part]');
    if (!btn) return;
    var part = btn.dataset.part;
    state.part = state.part === part ? 'all' : part;
    this.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-active', c.dataset.part === state.part); });
    applyFilter();
  });
  document.getElementById('resetFiltersBtn').addEventListener('click', function () {
    state.query = '';
    state.quick = 'all';
    state.part = 'all';
    els.search.value = '';
    document.querySelectorAll('#quickFilters .chip').forEach(function (c) { c.classList.toggle('is-active', c.dataset.filter === 'all'); });
    els.partFilters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
    applyFilter();
  });
  document.getElementById('resetOwnedBtn').addEventListener('click', function () {
    if (!window.confirm('确定清空当前角色的已获得记录吗？此操作不可撤销。')) return;
    state.owned = {};
    saveOwned();
    syncProgressUI();
    showToast('已清空当前角色的勾选记录');
  });
  document.getElementById('resetNotesBtn').addEventListener('click', function () {
    if (!window.confirm('确定清空当前角色的所有「我的备注」吗？此操作不可撤销。')) return;
    state.notes = {};
    saveNotes();
    syncProgressUI();
    showToast('已清空当前角色的备注');
  });
  els.toggleAllBtn.addEventListener('click', function () {
    var anyOpen = Array.prototype.some.call(els.sections.querySelectorAll('.section'), function (sec) {
      return sec.querySelector('.section-body').style.display !== 'none';
    }) || Array.prototype.some.call(els.sections.querySelectorAll('.group'), function (g) {
      return !g.classList.contains('collapsed');
    });
    els.sections.querySelectorAll('.section').forEach(function (sec) {
      var body = sec.querySelector('.section-body');
      var btn = sec.querySelector('.section-toggle');
      body.style.display = anyOpen ? 'none' : '';
      btn.textContent = anyOpen ? '展开' : '收起';
      var id = sec.dataset.section;
      if (anyOpen) state.collapsedSections.add(id); else state.collapsedSections.delete(id);
    });
    els.sections.querySelectorAll('.group').forEach(function (g) {
      g.classList.toggle('collapsed', anyOpen);
      g.querySelector('.group-toggle').setAttribute('aria-expanded', String(!anyOpen));
      var id = g.dataset.group;
      if (anyOpen) state.collapsedGroups.add(id); else state.collapsedGroups.delete(id);
    });
    updateToggleAllLabel();
  });
  function updateToggleAllLabel() {
    var allCollapsed = Array.prototype.every.call(els.sections.querySelectorAll('.section'), function (sec) {
      return sec.querySelector('.section-body').style.display === 'none';
    });
    els.toggleAllBtn.textContent = allCollapsed ? '全部展开' : '全部收起';
  }

  document.getElementById('backTopBtn').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Scroll spy ---------- */
  function setupScrollSpy() {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    var links = {};
    els.toc.querySelectorAll('a').forEach(function (a) { links[a.dataset.toc] = a; });
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (key) { links[key].classList.remove('is-current'); });
        var a = links[entry.target.dataset.section];
        if (a) a.classList.add('is-current');
      });
    }, { rootMargin: '-60px 0px -75% 0px', threshold: 0 });
    els.sections.querySelectorAll('.section').forEach(function (sec) { observer.observe(sec); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeRoleMenu();
      if (!els.roleModal.hidden) closeRoleForm();
      if (!els.mergedModal.hidden) closeMergedForm();
    }
  });

  /* ---------- Import / export ---------- */
  function exportData() {
    var payload = {
      format: 'jx3-lootbook',
      version: 2,
      exportedAt: new Date().toISOString(),
      activeId: state.profiles.activeId,
      roles: state.profiles.roles.map(function (role) {
        return {
          id: role.id,
          sect: role.sect || '',
          name: role.name || '',
          server: role.server || '',
          owned: Object.keys(role.owned).map(Number).sort(function (a, b) { return a - b; }),
          notes: role.notes
        };
      })
    };
    var text = JSON.stringify(payload, null, 2);
    var blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    var url = null;
    try { url = URL.createObjectURL(blob); } catch (e) { url = 'data:application/json;charset=utf-8,' + encodeURIComponent(text); }
    var link = document.createElement('a');
    link.href = url;
    link.download = 'jx3-lootbook-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (url && url.indexOf('blob:') === 0) {
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
    showToast('已导出 ' + payload.roles.length + ' 个角色的数据');
  }

  function parseImport(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('不是有效的 JSON 文件'); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('文件内容格式不正确');
    var roles = [];
    if (Array.isArray(data.roles) && data.roles.length) {
      data.roles.forEach(function (r, idx) {
        var role = newRole(r.sect || '', r.name || ('角色' + (idx + 1)), r.server || '');
        if (r.id) role.id = String(r.id);
        role.owned = normalizeOwned(r.owned);
        role.notes = normalizeNotes(r.notes);
        roles.push(role);
      });
    } else if (data.owned !== undefined || data.notes !== undefined) {
      var legacy = newRole('', '默认角色', '');
      legacy.owned = normalizeOwned(data.owned);
      legacy.notes = normalizeNotes(data.notes);
      roles.push(legacy);
    } else {
      throw new Error('文件中没有可导入的记录');
    }
    var seen = {};
    roles.forEach(function (role) {
      while (seen[role.id]) role.id = newRole('', '', '').id;
      seen[role.id] = true;
    });
    var activeId = data.activeId && seen[data.activeId] ? data.activeId : roles[0].id;
    return { format: 'jx3-lootbook', version: 2, activeId: activeId, roles: roles };
  }

  els.exportBtn.addEventListener('click', exportData);
  els.importBtn.addEventListener('click', function () { els.importFile.click(); });
  els.importFile.addEventListener('change', function () {
    var file = els.importFile.files && els.importFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = parseImport(String(reader.result));
        if (!window.confirm('导入将覆盖本机所有角色的勾选与备注，确定继续吗？')) return;
        state.profiles = parsed;
        var role = currentRole();
        state.owned = role.owned;
        state.notes = role.notes;
        expandOwnedGroups();
        saveProfiles();
        renderRoleUI();
        syncProgressUI();
        showToast('导入成功：' + parsed.roles.length + ' 个角色');
      } catch (e) {
        showToast('导入失败：' + (e && e.message ? e.message : '文件格式错误'));
      }
      els.importFile.value = '';
    };
    reader.onerror = function () {
      showToast('读取文件失败');
      els.importFile.value = '';
    };
    reader.readAsText(file, 'utf-8');
  });

  /* ---------- Boot ---------- */
  buildIndex();
  expandOwnedGroups();
  saveProfiles();
  render();
  renderRoleUI();
  applyFilter();
  updateToggleAllLabel();
})();
