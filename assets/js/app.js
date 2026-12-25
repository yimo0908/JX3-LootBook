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
  var VIEW_MODE_KEY = 'jx3loot_viewmode';
  var THEME_KEY = 'jx3loot_theme';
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
    mergedGroups: {},
    viewMode: 'dual',
    pendingCount: 0,
    pendingImport: null,
    migratedOnBoot: false,
    composing: false,
    storageWarned: false,
    activeTocLink: null
  };

  var els = {
    main: document.getElementById('main'),
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    sidebarToggleBtn: document.getElementById('sidebarToggleBtn'),
    sidebarCloseBtn: document.getElementById('sidebarCloseBtn'),
    sections: document.getElementById('sections'),
    viewSwitcher: document.getElementById('viewSwitcher'),
    viewModeBtns: Array.prototype.slice.call(document.querySelectorAll('[data-view-mode]')),
    viewPending: document.getElementById('viewPendingCount'),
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
    toastText: document.getElementById('toastText'),
    toastActionBtn: document.getElementById('toastActionBtn'),
    confirmModal: document.getElementById('confirmModal'),
    confirmModalTitle: document.getElementById('confirmModalTitle'),
    confirmModalMessage: document.getElementById('confirmModalMessage'),
    closeConfirmModalBtn: document.getElementById('closeConfirmModalBtn'),
    cancelConfirmBtn: document.getElementById('cancelConfirmBtn'),
    okConfirmBtn: document.getElementById('okConfirmBtn'),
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
    cancelMergedBtn: document.getElementById('cancelMergedIdBtn'),
    exportImageBtn: document.getElementById('exportImageBtn'),
    exportImageModal: document.getElementById('exportImageModal'),
    closeExportImageBtn: document.getElementById('closeExportImageBtn'),
    cancelExportImageBtn: document.getElementById('cancelExportImageBtn'),
    downloadExportImageBtn: document.getElementById('downloadExportImageBtn'),
    exportPreviewCanvas: document.getElementById('exportPreviewCanvas'),
    exportStatus: document.getElementById('exportStatus'),
    importModal: document.getElementById('importModal'),
    importSummary: document.getElementById('importSummary'),
    importRoleList: document.getElementById('importRoleList'),
    closeImportBtn: document.getElementById('closeImportModalBtn'),
    cancelImportBtn: document.getElementById('cancelImportBtn'),
    confirmImportBtn: document.getElementById('confirmImportBtn')
  };

  var EXPORT_W = 3840;
  var EXPORT_H = 2492;
  var EXPORT_COLS = 17;
  var EXPORT_ROWS = 26;
  var EXPORT_IMG_TIMEOUT_MS = 6000;
  var exportBusy = false;
  var exportGeneration = 0;
  var exportFullCanvas = null;
  var exportLastContext = null;
  var sectIconsPromise = null;
  var searchHaystacks = {};
  var confirmCallback = null;
  var toastActionHandler = null;
  var searchDebounceTimer = null;

  /* ---------- Utilities ---------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function nl2br(str) {
    return escapeHtml(str).replace(/\n/g, '<br>');
  }

  /* Match raw text first so HTML entities (&amp;, &#39;, etc.) are never corrupted */
  function highlight(str, query) {
    var raw = String(str == null ? '' : str);
    if (!query) return escapeHtml(raw);
    var lowerRaw = raw.toLowerCase();
    var lowerQ = String(query).toLowerCase();
    if (!lowerQ) return escapeHtml(raw);
    var out = '';
    var pos = 0;
    var idx;
    while ((idx = lowerRaw.indexOf(lowerQ, pos)) !== -1) {
      out += escapeHtml(raw.slice(pos, idx));
      out += '<mark>' + escapeHtml(raw.slice(idx, idx + lowerQ.length)) + '</mark>';
      pos = idx + lowerQ.length;
    }
    out += escapeHtml(raw.slice(pos));
    return out;
  }

  function showToast(message, options) {
    var opts = options || {};
    els.toastText.textContent = message;
    toastActionHandler = typeof opts.onAction === 'function' ? opts.onAction : null;
    if (opts.actionLabel && toastActionHandler) {
      els.toastActionBtn.textContent = opts.actionLabel;
      els.toastActionBtn.hidden = false;
    } else {
      els.toastActionBtn.hidden = true;
      els.toastActionBtn.textContent = '';
    }
    els.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
      els.toast.hidden = true;
      toastActionHandler = null;
    }, opts.duration || (toastActionHandler ? 5000 : 1900));
  }

  if (els.toastActionBtn) {
    els.toastActionBtn.addEventListener('click', function () {
      var fn = toastActionHandler;
      toastActionHandler = null;
      els.toast.hidden = true;
      clearTimeout(showToast.timer);
      if (fn) fn();
    });
  }

  function openConfirm(title, message, onConfirm, confirmLabel) {
    confirmCallback = typeof onConfirm === 'function' ? onConfirm : null;
    els.confirmModalTitle.textContent = title || '确认操作';
    els.confirmModalMessage.textContent = message || '';
    els.okConfirmBtn.textContent = confirmLabel || '确认';
    els.confirmModal.hidden = false;
    els.okConfirmBtn.focus();
  }

  function closeConfirm() {
    els.confirmModal.hidden = true;
    confirmCallback = null;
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
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      if (!state.storageWarned) {
        state.storageWarned = true;
        showToast('本机存储不可用或已满，请及时导出 JSON 备份进度', { duration: 4200 });
      }
      return false;
    }
  }

  function loadSectIconsData() {
    if (window.SECT_ICON_DATA) return Promise.resolve(window.SECT_ICON_DATA);
    if (sectIconsPromise) return sectIconsPromise;
    sectIconsPromise = new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = 'assets/js/sect-icons-data.js';
      script.async = true;
      script.onload = function () { resolve(window.SECT_ICON_DATA || {}); };
      script.onerror = function () {
        sectIconsPromise = null;
        resolve({});
      };
      document.head.appendChild(script);
    });
    return sectIconsPromise;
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

  function normalizeMode(value) {
    return value === 'raid' || value === 'party' ? value : '';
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
          if (!findRole(parsed, parsed.activeId)) {
            var cookieActive = readCookie(ACTIVE_COOKIE_KEY);
            parsed.activeId = findRole(parsed, cookieActive) ? cookieActive : parsed.roles[0].id;
          }
          parsed.format = 'jx3-lootbook';
          parsed.version = 2;
          return parsed;
        }
      } catch (e) { /* fall through to migration */ }
    }

    /* Migrate legacy single-role data into a default role. */
    state.migratedOnBoot = true;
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
  var savedViewMode = readStore(VIEW_MODE_KEY);
  state.viewMode = savedViewMode === 'single' ? 'single' : 'dual';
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
        var manualMode = normalizeMode(entry.mode);
        if (manualMode) group.mode = manualMode;
        section.groups.push(group);
      }
      var item = Object.assign({}, entry.item || {}, { id: Number(entry.id), manual: true });
      if (isMergedId(entry.mergedId)) item.mergedId = entry.mergedId;
      if (!item.iconId && entry.iconId) item.iconId = entry.iconId;
      applyMergedId(item);
      group.items.push(item);
    });

    var pending = 0;
    view.sections.forEach(function (section) {
      section.groups.forEach(function (g, index) {
        g.__order = index;
        var mode = normalizeMode(g.mode);
        if (g.mode && !mode) {
          console.warn('[JX3-LootBook] 副本 ' + g.id + '（' + g.title + '）的 mode 值无效：' + g.mode + '，按待分类处理');
        }
        if (!mode) {
          delete g.mode;
          g.modePending = true;
          pending++;
        } else {
          g.mode = mode;
          g.modePending = false;
        }
      });
    });
    state.pendingCount = pending;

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

  function updateSearchHaystack(item) {
    searchHaystacks[item.id] = [item.name, item.boss, item.part, item.note, state.notes[item.id] || ''].join(' ').toLowerCase();
  }

  function rebuildSearchHaystacks() {
    searchHaystacks = {};
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(updateSearchHaystack);
      });
    });
  }

  /* ---------- Rendering ---------- */
  function itemIconHtml(item) {
    if (item.iconId) {
      return '<a class="item-icon-link" href="https://www.jx3box.com/item/view/' + encodeURIComponent(item.mergedId) +
        '" target="_blank" rel="noopener noreferrer" title="在剑网3魔盒查看">' +
        '<img class="item-icon" src="https://icon.jx3box.com/icon/' + encodeURIComponent(item.iconId) +
        '.png" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>';
    }
    if (item.mergedSource === 'conflict' || item.mergedSource === 'unknown') {
      return '<button type="button" class="item-icon-missing" data-action="fill-merged" data-id="' + item.id +
        '" title="点击填写合表ID">?</button>';
    }
    return '<span class="item-icon-placeholder" title="暂无物品图标"></span>';
  }

  /* Separated from icon node so search highlighting never destroys/recreates <img> */
  function itemLabelHtml(item) {
    var html = highlight(item.name, state.query);
    if (item.star) html += ' <span class="star" title="特效挂件">★</span>';
    if (item.variant) html += ' <span class="badge variant">改款</span>';
    if (item.manual) html += ' <span class="badge manual">手动</span>';
    if (item.mergedSource === 'conflict' || item.mergedSource === 'unknown') {
      html += ' <button type="button" class="badge needs-id" data-action="fill-merged" data-id="' + item.id +
        '">填写合表ID</button>';
    }
    return html;
  }

  function itemNameHtml(item) {
    return itemIconHtml(item) + '<span class="item-label">' + itemLabelHtml(item) + '</span>';
  }

  function notePreviewHtml(text, query) {
    if (!text) return '';
    return '<span class="note-preview-icon" aria-hidden="true">✎</span><span class="note-preview-text">' + highlight(text, query) + '</span>';
  }

  function syncRowNoteUI(row, noteText, query) {
    if (!row) return;
    var text = noteText || '';
    row.classList.toggle('has-note', !!text);
    var preview = row.querySelector('.note-preview');
    if (preview) {
      preview.innerHTML = notePreviewHtml(text, query);
    }
  }

  function itemRow(item) {
    var owned = !!state.owned[item.id];
    var noteText = state.notes[item.id] || '';
    var hasNote = !!noteText;
    return '<tr data-id="' + item.id + '" class="item-row' + (owned ? ' is-owned' : '') + (hasNote ? ' has-note' : '') + '">' +
      '<td class="col-owned"><input type="checkbox" class="owned-check" data-id="' + item.id + '"' +
        (owned ? ' checked' : '') + ' aria-label="已获得：' + escapeHtml(item.name) + '"></td>' +
      '<td class="col-name"><span class="item-name">' + itemNameHtml(item) + '</span></td>' +
      '<td class="col-part">' + (item.part ? '<span class="part-tag">' + highlight(item.part, state.query) + '</span>' : '') + '</td>' +
      '<td class="col-boss">' + (item.boss ? highlight(item.boss, state.query) : '') + '</td>' +
      '<td class="col-note">' + (item.note ? '<span class="note-text">' + nl2br(item.note) + '</span>' : '') + '</td>' +
      '<td class="col-usernote">' +
        '<button type="button" class="note-trigger" data-action="edit-note" data-id="' + item.id + '" aria-label="添加备注：' + escapeHtml(item.name) + '">+ 备注</button>' +
        '<button type="button" class="note-preview" data-action="edit-note" data-id="' + item.id + '" aria-label="编辑备注：' + escapeHtml(item.name) + '">' + notePreviewHtml(noteText, state.query) + '</button>' +
        '<input type="text" class="user-note-input" data-id="' + item.id +
        '" value="' + escapeHtml(noteText) + '" placeholder="我的备注" maxlength="200" aria-label="我的备注：' + escapeHtml(item.name) + '">' +
      '</td>' +
    '</tr>';
  }

  function groupHtml(group) {
    var pendingBadge = group.modePending
      ? ' <span class="badge pending-class" title="未标注 mode，双列模式下暂归入右栏">待分类</span>'
      : '';
    return '<section class="group" id="' + escapeHtml(group.id) + '" data-group="' + escapeHtml(group.id) +
        '" data-mode="' + (group.mode || 'pending') + '" data-order="' + Number(group.__order || 0) + '">' +
      '<div class="group-head">' +
        '<button type="button" class="group-toggle" aria-expanded="true">' +
          '<h3>' + highlight(group.title, state.query).replace(/\n/g, '<br>') + '</h3>' + pendingBadge +
          '<span class="count">' + groupVisibleCount(group) + '</span>' +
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
    var pairedIds = { v9: true, anniv: true };
    var pairStart = -1;
    var pairEnd = -1;
    if (state.viewMode === 'dual') {
      view.sections.forEach(function (s, i) {
        if (!pairedIds[s.id]) return;
        if (pairStart < 0) pairStart = i;
        pairEnd = i;
      });
    }
    els.sections.innerHTML = view.sections.map(function (section, index) {
      var count = sectionVisibleCount(section);
      var bodyHtml;
      if (state.viewMode === 'dual') {
        var raid = section.groups.filter(function (g) { return g.mode === 'raid'; });
        var right = section.groups.filter(function (g) { return g.mode !== 'raid'; });
        bodyHtml = (raid.length ? '<div class="dual-col dual-col--raid">' + raid.map(groupHtml).join('') + '</div>' : '') +
          (right.length ? '<div class="dual-col dual-col--party">' + right.map(groupHtml).join('') + '</div>' : '');
      } else {
        bodyHtml = section.groups.map(groupHtml).join('');
      }
      var sectionHtml = '<section class="section" id="' + escapeHtml(section.id) + '" data-section="' + escapeHtml(section.id) + '">' +
        '<div class="section-title-row">' +
          '<h2>' + escapeHtml(section.title) + '</h2>' +
          '<span class="count">' + count + ' 件</span>' +
          '<button type="button" class="text-btn section-toggle" data-toggle-section="' + escapeHtml(section.id) + '">收起</button>' +
        '</div>' +
        '<div class="section-body' + (state.viewMode === 'dual' ? ' is-dual' : '') + '">' + bodyHtml + '</div>' +
      '</section>';
      if (state.viewMode !== 'dual') return sectionHtml;
      return (index === pairStart ? '<div class="section-pair">' : '') +
        sectionHtml + (index === pairEnd ? '</div>' : '');
    }).join('');

    els.toc.innerHTML = view.sections.map(function (section) {
      var count = sectionVisibleCount(section);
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
    els.lead.textContent = '共 ' + totalCount() + ' 件挂件条目（含 ' + view.meta.counts.variants + ' 件改款和全部门派的所有武技殊影图）。勾选与我的备注按角色分别保存在本机，可导入导出。';
    els.sourceNote.textContent = '生成时间：' + view.meta.generated;
    updateProgress();
    updateSectCounts();
    updatePendingUI();
    applyViewMode();
    restoreCollapse();
    setupScrollSpy();
  }

  function updatePendingUI() {
    if (state.pendingCount > 0) {
      els.viewPending.hidden = false;
      els.viewPending.textContent = '待分类 ' + state.pendingCount;
      els.viewPending.title = '有 ' + state.pendingCount + ' 个副本未标注 mode，双列模式下暂归入右栏';
    } else {
      els.viewPending.hidden = true;
      els.viewPending.textContent = '';
    }
  }

  function syncDualColumns() {
    els.sections.querySelectorAll('.section-body.is-dual').forEach(function (body) {
      var visible = 0;
      Array.prototype.forEach.call(body.querySelectorAll('.dual-col'), function (col) {
        var hasVisible = Array.prototype.some.call(col.querySelectorAll('.group'), function (g) {
          return !g.classList.contains('is-hidden-group');
        });
        col.classList.toggle('is-empty', !hasVisible);
        if (hasVisible) visible++;
      });
      body.classList.toggle('is-solo', visible === 1);
    });
    els.sections.querySelectorAll('.section-pair').forEach(function (pair) {
      var visible = 0;
      Array.prototype.forEach.call(pair.querySelectorAll('.section'), function (sec) {
        if (!sec.classList.contains('is-hidden-section')) visible++;
      });
      pair.classList.toggle('is-solo', visible === 1);
    });
  }

  /* 双列时把「通用」与「忆兮·十周年出品」并排显示 */
  function syncSectionPair(dual) {
    var pair = els.sections.querySelector('.section-pair');
    if (dual) {
      if (pair) return;
      var sections = ['v9', 'anniv'].map(function (id) {
        return els.sections.querySelector('.section[data-section="' + id + '"]');
      }).filter(Boolean);
      if (sections.length < 2) return;
      var wrap = document.createElement('div');
      wrap.className = 'section-pair';
      els.sections.insertBefore(wrap, sections[0]);
      sections.forEach(function (sec) { wrap.appendChild(sec); });
    } else {
      if (!pair) return;
      Array.prototype.slice.call(pair.children).forEach(function (sec) {
        els.sections.insertBefore(sec, pair);
      });
      els.sections.removeChild(pair);
    }
  }

  /* 只搬移已有节点，保留勾选、备注输入与折叠状态 */
  function applyViewMode() {
    var dual = state.viewMode === 'dual';
    els.main.classList.toggle('is-dual', dual);
    syncSectionPair(dual);
    Array.prototype.forEach.call(els.sections.querySelectorAll('.section-body'), function (body) {
      if (dual) {
        if (body.querySelector('.dual-col')) return;
        var raidCol = document.createElement('div');
        raidCol.className = 'dual-col dual-col--raid';
        var partyCol = document.createElement('div');
        partyCol.className = 'dual-col dual-col--party';
        Array.prototype.filter.call(body.children, function (el) {
          return el.classList.contains('group');
        }).forEach(function (g) {
          (g.dataset.mode === 'raid' ? raidCol : partyCol).appendChild(g);
        });
        if (raidCol.children.length) body.appendChild(raidCol);
        if (partyCol.children.length) body.appendChild(partyCol);
        body.classList.add('is-dual');
      } else {
        var cols = Array.prototype.filter.call(body.children, function (el) {
          return el.classList.contains('dual-col');
        });
        if (!cols.length) return;
        var groups = [];
        cols.forEach(function (col) {
          Array.prototype.forEach.call(col.children, function (g) { groups.push(g); });
        });
        groups.sort(function (a, b) { return Number(a.dataset.order) - Number(b.dataset.order); });
        groups.forEach(function (g) { body.appendChild(g); });
        cols.forEach(function (col) { body.removeChild(col); });
        body.classList.remove('is-dual', 'is-solo');
      }
    });
    els.viewModeBtns.forEach(function (btn) {
      var active = btn.dataset.viewMode === state.viewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    syncDualColumns();
  }

  function restoreCollapse() {
    els.sections.querySelectorAll('.group').forEach(function (g) {
      var collapsed = state.collapsedGroups.has(g.dataset.group);
      g.classList.toggle('collapsed', collapsed);
      g.querySelector('.group-toggle').setAttribute('aria-expanded', String(!collapsed));
    });
  }

  function updateProgress() {
    var counted = {};
    var total = 0;
    var owned = 0;
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(function (item) {
          if (!roleVisible(item)) return;
          var key = isMergedId(item.mergedId) ? item.mergedId : 'id:' + item.id;
          if (counted[key]) return;
          counted[key] = true;
          total++;
          var ids = state.mergedGroups[key] || [item.id];
          if (ids.some(function (id) { return !!state.owned[id]; })) owned++;
        });
      });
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
    openConfirm(
      '删除角色',
      '确定删除角色「' + roleLabel(target) + '」及其勾选与备注吗？此操作不可撤销。',
      function () {
        state.profiles.roles = state.profiles.roles.filter(function (r) { return r.id !== id; });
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
      },
      '删除'
    );
  }

  /* ---------- Filtering ---------- */
  function itemMatches(item) {
    if (state.quick === 'star' && !item.star) return false;
    if (state.quick === 'variant' && !item.variant) return false;
    if (state.quick === 'missing' && state.owned[item.id]) return false;
    if (state.part !== 'all' && item.part !== state.part) return false;
    if (state.query) {
      var haystack = searchHaystacks[item.id];
      if (haystack === undefined) {
        updateSearchHaystack(item);
        haystack = searchHaystacks[item.id];
      }
      if (haystack.indexOf(state.query.toLowerCase()) === -1) return false;
    }
    if (!roleVisible(item)) return false;
    return true;
  }

  function visibleTotalCount() {
    var n = 0;
    view.sections.forEach(function (s) { n += sectionVisibleCount(s); });
    return n;
  }

  /* 角色门派可见性：无 sect 的条目对所有角色可见；有 sect 的只对同门派角色可见。
     计数与导出共用这一判定，保证数字与实际显示一致。 */
  function roleVisible(item) {
    if (!item.sect) return true;
    var role = currentRole();
    return !!(role && role.sect && role.sect === item.sect);
  }

  function groupVisibleCount(group) {
    var n = 0;
    group.items.forEach(function (item) { if (roleVisible(item)) n++; });
    return n;
  }

  function sectionVisibleCount(section) {
    var n = 0;
    section.groups.forEach(function (g) { n += groupVisibleCount(g); });
    return n;
  }

  function updateSectCounts() {
    var sectionMap = {};
    var groupMap = {};
    view.sections.forEach(function (s) {
      sectionMap[s.id] = s;
      s.groups.forEach(function (g) { groupMap[g.id] = g; });
    });
    els.toc.querySelectorAll('[data-toc]').forEach(function (a) {
      var s = sectionMap[a.getAttribute('data-toc')];
      var el = a.querySelector('.toc-count');
      if (s && el) el.textContent = sectionVisibleCount(s);
    });
    els.sections.querySelectorAll('.section').forEach(function (secEl) {
      var s = sectionMap[secEl.getAttribute('data-section')];
      var el = secEl.querySelector('.section-title-row .count');
      if (s && el) el.textContent = sectionVisibleCount(s) + ' 件';
      secEl.querySelectorAll('.group').forEach(function (grpEl) {
        var g = groupMap[grpEl.getAttribute('data-group')];
        var c = grpEl.querySelector('.group-toggle .count');
        if (g && c) c.textContent = groupVisibleCount(g);
      });
    });
  }

  var lastHighlightQuery = '';

  function syncBaizhanTip() {
    var existing = document.getElementById('baizhanEmptyTip');
    var baizhanSec = els.sections.querySelector('.section[data-section="v12"]');
    if (!baizhanSec) return;
    var role = currentRole();
    var needsTip = !role || !role.sect || role.sect === '无相';
    if (!needsTip || state.filtering) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    var tip = document.createElement('div');
    tip.id = 'baizhanEmptyTip';
    tip.className = 'baizhan-empty-tip';
    tip.innerHTML = '<span>当前角色未设置门派（或为「无相」），百战异闻录·武技殊影图已隐藏。</span>' +
      '<button type="button" class="text-btn" id="baizhanEditRoleBtn">设置门派</button>';
    baizhanSec.appendChild(tip);
    var editBtn = tip.querySelector('#baizhanEditRoleBtn');
    if (editBtn) {
      editBtn.addEventListener('click', function () {
        if (role) openRoleForm(role.id);
      });
    }
  }

  function applyFilter() {
    state.filtering = !!(state.query || state.quick !== 'all' || state.part !== 'all');
    var queryChanged = state.query !== lastHighlightQuery;
    var visible = 0;
    els.sections.querySelectorAll('.section').forEach(function (secEl) {
      var secId = secEl.dataset.section;
      var secVisible = 0;
      secEl.querySelectorAll('.group').forEach(function (grpEl) {
        var grpVisible = 0;
        if (queryChanged) {
          var sample = grpEl.querySelector('.item-row');
          var ctx = sample ? itemIndex[Number(sample.dataset.id)] : null;
          if (ctx) grpEl.querySelector('.group-toggle h3').innerHTML = highlight(ctx.group, state.query).replace(/\n/g, '<br>');
        }
        grpEl.querySelectorAll('.item-row').forEach(function (row) {
          var item = findItem(Number(row.dataset.id));
          var match = item ? itemMatches(item) : false;
          var wasHidden = row.classList.contains('is-hidden');
          if (wasHidden !== !match) row.classList.toggle('is-hidden', !match);
          if (item && queryChanged && match) {
            var labelEl = row.querySelector('.item-label');
            if (labelEl) labelEl.innerHTML = itemLabelHtml(item);
            var partEl = row.querySelector('.part-tag');
            if (partEl && item.part) partEl.innerHTML = highlight(item.part, state.query);
            var bossEl = row.querySelector('.col-boss');
            if (bossEl && item.boss) bossEl.innerHTML = highlight(item.boss, state.query);
            var noteEl = row.querySelector('.note-text');
            if (noteEl && item.note) noteEl.innerHTML = highlight(item.note, state.query).replace(/\n/g, '<br>');
            if (!row.classList.contains('is-editing-note')) {
              syncRowNoteUI(row, state.notes[item.id] || '', state.query);
            }
          }
          if (match) grpVisible++;
        });
        var hideGrp = grpVisible === 0;
        if (grpEl.classList.contains('is-hidden-group') !== hideGrp) {
          grpEl.classList.toggle('is-hidden-group', hideGrp);
        }
        if (state.filtering && grpVisible > 0) grpEl.classList.remove('collapsed');
        secVisible += grpVisible;
      });
      var hideSec = secVisible === 0;
      if (secEl.classList.contains('is-hidden-section') !== hideSec) {
        secEl.classList.toggle('is-hidden-section', hideSec);
      }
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

    lastHighlightQuery = state.query;
    var roleTotal = visibleTotalCount();
    els.emptyState.hidden = visible !== 0;
    els.resultHint.textContent = state.filtering
      ? ('匹配 ' + visible + ' / ' + roleTotal + ' 件')
      : ('显示全部 ' + roleTotal + ' 件');
    els.clearSearch.hidden = !state.query;
    syncDualColumns();
    updateSectCounts();
    syncBaizhanTip();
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
    var row = input.closest('.item-row');
    syncRowNoteUI(row, value, state.query);
    var item = findItem(id);
    if (item) updateSearchHaystack(item);
    clearTimeout(saveNotes.timer);
    saveNotes.timer = setTimeout(saveNotes, 200);
  });

  function startNoteEdit(row) {
    if (!row) return;
    var input = row.querySelector('.user-note-input');
    if (!input) return;
    els.sections.querySelectorAll('.item-row.is-editing-note').forEach(function (other) {
      if (other !== row) other.classList.remove('is-editing-note');
    });
    input.dataset.origValue = state.notes[Number(input.dataset.id)] || '';
    row.classList.add('is-editing-note');
    input.focus();
    var len = input.value.length;
    try { input.setSelectionRange(len, len); } catch (e) {}
  }

  els.sections.addEventListener('keydown', function (event) {
    var input = event.target;
    if (!input.classList.contains('user-note-input')) return;
    var row = input.closest('.item-row');
    if (!row || !row.classList.contains('is-editing-note')) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      var orig = input.dataset.origValue || '';
      var id = Number(input.dataset.id);
      input.value = orig;
      if (orig) state.notes[id] = orig;
      else delete state.notes[id];
      syncRowNoteUI(row, orig, state.query);
      var item = findItem(id);
      if (item) updateSearchHaystack(item);
      clearTimeout(saveNotes.timer);
      saveNotes();
      input.blur();
    }
  });

  els.sections.addEventListener('focusout', function (event) {
    var input = event.target;
    if (!input.classList.contains('user-note-input')) return;
    var row = input.closest('.item-row');
    if (!row || !row.classList.contains('is-editing-note')) return;
    var id = Number(input.dataset.id);
    var value = input.value.trim();
    if (value) state.notes[id] = value;
    else delete state.notes[id];
    input.value = value;
    row.classList.remove('is-editing-note');
    delete input.dataset.origValue;
    syncRowNoteUI(row, value, state.query);
    var item = findItem(id);
    if (item) updateSearchHaystack(item);
    clearTimeout(saveNotes.timer);
    saveNotes();
  });

  function syncProgressUI() {
    rebuildSearchHaystacks();
    document.querySelectorAll('.owned-check').forEach(function (cb) {
      var checked = !!state.owned[Number(cb.dataset.id)];
      if (cb.checked !== checked) cb.checked = checked;
      var tr = cb.closest('tr');
      if (tr) tr.classList.toggle('is-owned', checked);
    });
    document.querySelectorAll('.user-note-input').forEach(function (input) {
      var nextVal = state.notes[Number(input.dataset.id)] || '';
      if (input.value !== nextVal) input.value = nextVal;
      var row = input.closest('.item-row');
      if (row) {
        row.classList.remove('is-editing-note');
        syncRowNoteUI(row, nextVal, state.query);
      }
    });
    updateProgress();
    applyFilter();
  }

  els.sections.addEventListener('click', function (event) {
    var editNote = event.target.closest('[data-action="edit-note"]');
    if (editNote) {
      startNoteEdit(editNote.closest('.item-row'));
      return;
    }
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
    buildIndex();
    expandOwnedGroups();
    saveOwned();
    var targetRow = els.sections.querySelector('.item-row[data-id="' + item.id + '"]');
    if (targetRow) {
      var nameEl = targetRow.querySelector('.item-name');
      if (nameEl) nameEl.innerHTML = itemNameHtml(item);
    }
    ownedIdsFor(item).forEach(function (relatedId) {
      var row = els.sections.querySelector('.item-row[data-id="' + relatedId + '"]');
      var check = els.sections.querySelector('.owned-check[data-id="' + relatedId + '"]');
      var isOwned = !!state.owned[relatedId];
      if (row) row.classList.toggle('is-owned', isOwned);
      if (check) check.checked = isOwned;
    });
    updateProgress();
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

  /* ---------- Events: filters (IME-safe debounce) ---------- */
  function runSearchNow() {
    clearTimeout(searchDebounceTimer);
    var next = els.search.value.trim();
    if (next === state.query) return;
    state.query = next;
    applyFilter();
  }
  els.search.addEventListener('compositionstart', function () { state.composing = true; });
  els.search.addEventListener('compositionend', function () {
    state.composing = false;
    runSearchNow();
  });
  els.search.addEventListener('input', function () {
    els.clearSearch.hidden = !els.search.value;
    if (state.composing) return;
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(runSearchNow, 120);
  });
  els.clearSearch.addEventListener('click', function () {
    clearTimeout(searchDebounceTimer);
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
    clearTimeout(searchDebounceTimer);
    state.query = '';
    state.quick = 'all';
    state.part = 'all';
    els.search.value = '';
    document.querySelectorAll('#quickFilters .chip').forEach(function (c) { c.classList.toggle('is-active', c.dataset.filter === 'all'); });
    els.partFilters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
    applyFilter();
  });
  document.getElementById('resetOwnedBtn').addEventListener('click', function () {
    var role = currentRole();
    if (!role) return;
    var count = Object.keys(role.owned).length;
    if (!count) { showToast('当前角色暂无已获得记录'); return; }
    openConfirm(
      '清空已获得记录',
      '确定清空当前角色「' + roleLabel(role) + '」的 ' + count + ' 条已获得记录吗？',
      function () {
        var backup = cloneMap(role.owned);
        var fresh = {};
        role.owned = fresh;
        state.owned = fresh;
        saveOwned();
        syncProgressUI();
        showToast('已清空当前角色的勾选记录', {
          actionLabel: '撤销',
          duration: 5000,
          onAction: function () {
            role.owned = backup;
            state.owned = backup;
            saveOwned();
            syncProgressUI();
            showToast('已恢复已获得记录');
          }
        });
      },
      '清空'
    );
  });
  document.getElementById('resetNotesBtn').addEventListener('click', function () {
    var role = currentRole();
    if (!role) return;
    var count = Object.keys(role.notes).length;
    if (!count) { showToast('当前角色暂无个人备注'); return; }
    openConfirm(
      '清空我的备注',
      '确定清空当前角色「' + roleLabel(role) + '」的 ' + count + ' 条备注吗？',
      function () {
        var backup = cloneMap(role.notes);
        var fresh = {};
        role.notes = fresh;
        state.notes = fresh;
        saveNotes();
        syncProgressUI();
        showToast('已清空当前角色的备注', {
          actionLabel: '撤销',
          duration: 5000,
          onAction: function () {
            role.notes = backup;
            state.notes = backup;
            saveNotes();
            syncProgressUI();
            showToast('已恢复个人备注');
          }
        });
      },
      '清空'
    );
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

  var backTopBtn = document.getElementById('backTopBtn');
  var backTopTimer = null;
  function updateBackTopVisibility() {
    backTopBtn.classList.toggle('is-visible', window.scrollY > 200);
  }
  window.addEventListener('scroll', function () {
    if (backTopTimer) return;
    backTopTimer = requestAnimationFrame(function () {
      backTopTimer = null;
      updateBackTopVisibility();
    });
  }, { passive: true });
  updateBackTopVisibility();
  backTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Theme toggle ---------- */
  var themeToggleBtn = document.getElementById('themeToggleBtn');
  var liquidGlassCSS = document.getElementById('liquidGlassCSS');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    var isGlass = theme === 'glass';
    liquidGlassCSS.disabled = !isGlass;
    themeToggleBtn.textContent = isGlass ? '☀' : '☾';
    themeColorMeta.setAttribute('content', isGlass ? '#0a0e1a' : '#f7f6f2');
  }
  applyTheme(readStore(THEME_KEY) || 'light');
  themeToggleBtn.addEventListener('click', function () {
    var current = readStore(THEME_KEY) || 'light';
    var next = current === 'glass' ? 'light' : 'glass';
    applyTheme(next);
    writeStore(THEME_KEY, next);
  });

  /* ---------- Events: view mode ---------- */
  els.viewSwitcher.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-view-mode]');
    if (!btn || btn.dataset.viewMode === state.viewMode) return;
    state.viewMode = btn.dataset.viewMode;
    writeStore(VIEW_MODE_KEY, state.viewMode);
    applyViewMode();
  });

  /* ---------- Mobile drawer ---------- */
  function setDrawerOpen(open) {
    if (!els.sidebar) return;
    els.sidebar.classList.toggle('is-open', open);
    if (els.sidebarBackdrop) els.sidebarBackdrop.hidden = !open;
    if (els.sidebarToggleBtn) els.sidebarToggleBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
  }
  if (els.sidebarToggleBtn) {
    els.sidebarToggleBtn.addEventListener('click', function () {
      setDrawerOpen(!els.sidebar.classList.contains('is-open'));
    });
  }
  if (els.sidebarCloseBtn) {
    els.sidebarCloseBtn.addEventListener('click', function () { setDrawerOpen(false); });
  }
  if (els.sidebarBackdrop) {
    els.sidebarBackdrop.addEventListener('click', function () { setDrawerOpen(false); });
  }
  els.toc.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-toc]');
    if (!link) return;
    var targetId = link.dataset.toc;
    var target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    if (window.innerWidth <= 1024) setDrawerOpen(false);
    if (target.classList.contains('is-hidden-section')) return;
    if (state.activeTocLink && state.activeTocLink !== link) {
      state.activeTocLink.classList.remove('is-current');
    }
    link.classList.add('is-current');
    state.activeTocLink = link;
    if (history.replaceState) {
      try { history.replaceState(null, '', '#' + encodeURIComponent(targetId)); } catch (e) {}
    }
    var header = document.getElementById('topbar');
    var offset = (header ? header.getBoundingClientRect().height : 56) + 12;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var scrollToTarget = function () {
      var top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    };
    requestAnimationFrame(scrollToTarget);
  });

  /* ---------- Confirm modal events ---------- */
  els.closeConfirmModalBtn.addEventListener('click', closeConfirm);
  els.cancelConfirmBtn.addEventListener('click', closeConfirm);
  els.confirmModal.addEventListener('click', function (event) {
    if (event.target === els.confirmModal) closeConfirm();
  });
  els.okConfirmBtn.addEventListener('click', function () {
    var fn = confirmCallback;
    closeConfirm();
    if (fn) fn();
  });

  /* ---------- Scroll spy (cached active link) ---------- */
  function setupScrollSpy() {
    if (observer) observer.disconnect();
    state.activeTocLink = null;
    if (!('IntersectionObserver' in window)) return;
    var links = {};
    els.toc.querySelectorAll('a').forEach(function (a) { links[a.dataset.toc] = a; });
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var next = links[entry.target.dataset.section];
        if (!next || next === state.activeTocLink) return;
        if (state.activeTocLink) state.activeTocLink.classList.remove('is-current');
        next.classList.add('is-current');
        state.activeTocLink = next;
      });
    }, { rootMargin: '-60px 0px -75% 0px', threshold: 0 });
    els.sections.querySelectorAll('.section').forEach(function (sec) { observer.observe(sec); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeRoleMenu();
      setDrawerOpen(false);
      if (!els.confirmModal.hidden) closeConfirm();
      if (!els.roleModal.hidden) closeRoleForm();
      if (!els.mergedModal.hidden) closeMergedForm();
      if (!els.exportImageModal.hidden) closeExportModal();
      if (!els.importModal.hidden) closeImportModal();
    }
  });

  /* Capturing icon error fallback (replaces inline onerror attribute) */
  document.addEventListener('error', function (event) {
    var el = event.target;
    if (el && el.tagName === 'IMG' && el.classList.contains('item-icon')) {
      el.classList.add('is-broken');
      if (el.parentNode) el.parentNode.classList.add('is-broken');
    }
  }, true);

  /* Cross-tab storage sync to prevent silent overwrites */
  window.addEventListener('storage', function (event) {
    if (event.key === PROFILE_KEY && event.newValue) {
      state.profiles = loadProfiles();
      var active = currentRole();
      state.owned = active.owned;
      state.notes = active.notes;
      expandOwnedGroups();
      renderRoleUI();
      syncProgressUI();
      showToast('已同步其他标签页的最新进度');
    } else if (event.key === THEME_KEY) {
      applyTheme(event.newValue || 'light');
    }
  });

  /* ---------- Import / export ---------- */
  function exportData() {
    var payload = {
      format: 'jx3-lootbook',
      version: 2,
      exportedAt: new Date().toISOString(),
      activeId: state.profiles.activeId,
      mergedOverrides: cloneMap(state.mergedOverrides),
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

  /* ---------- Image export (3840 × 2492) ---------- */
  function exportItemKey(item) {
    return isMergedId(item.mergedId) ? item.mergedId : 'id:' + item.id;
  }

  function exportItemOwned(item) {
    var ids = state.mergedGroups[exportItemKey(item)] || [item.id];
    return ids.some(function (id) { return !!state.owned[id]; });
  }

  function exportItemsInOrder() {
    var items = [];
    var seen = {};
    view.sections.forEach(function (section) {
      section.groups.forEach(function (group) {
        group.items.forEach(function (item) {
          if (!roleVisible(item)) return;
          var key = exportItemKey(item);
          if (seen[key]) return;
          seen[key] = true;
          items.push(item);
        });
      });
    });
    return items;
  }

  function loadImage(src, crossOrigin, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var finished = false;
      var timer = setTimeout(function () {
        if (finished) return;
        finished = true;
        img.src = '';
        reject(new Error('图片加载超时'));
      }, timeoutMs || EXPORT_IMG_TIMEOUT_MS);
      if (crossOrigin) img.crossOrigin = crossOrigin;
      img.onload = function () {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = function () {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        reject(new Error('图片加载失败'));
      };
      img.src = src;
    });
  }

  function preloadImages(urls, crossOrigin, onProgress) {
    var results = {};
    return new Promise(function (resolve) {
      if (!urls.length) { resolve(results); return; }
      var index = 0;
      var done = 0;
      function next() {
        if (index >= urls.length) {
          if (done === urls.length) resolve(results);
          return;
        }
        var url = urls[index++];
        loadImage(url, crossOrigin).then(function (img) { results[url] = img; })
          .catch(function () { results[url] = null; })
          .then(function () {
            done++;
            if (onProgress) onProgress(done, urls.length);
            next();
          });
      }
      for (var i = 0; i < Math.min(12, urls.length); i++) next();
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fitCanvasText(ctx, text, maxWidth) {
    text = String(text == null ? '' : text);
    if (ctx.measureText(text).width <= maxWidth) return text;
    var ellipsis = '…';
    var low = 0;
    var high = text.length;
    while (low < high) {
      var mid = Math.ceil((low + high) / 2);
      if (ctx.measureText(text.slice(0, mid) + ellipsis).width <= maxWidth) low = mid;
      else high = mid - 1;
    }
    return text.slice(0, low) + ellipsis;
  }

  function drawPlaceholderIcon(ctx, x, y, size, owned) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = owned ? '#cfccc0' : '#dedcd4';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x + 1, y + 1, size - 2, size - 2, 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = owned ? '#98968c' : '#cfccc0';
    ctx.font = '24px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x + size / 2, y + size / 2);
    ctx.restore();
  }

  function drawExportCard(ctx, items, role, images, sectImage, ownedCount) {
    var margin = 48;
    var headerH = 180;
    var footerH = 96;
    var font = '"Microsoft YaHei", "PingFang SC", sans-serif';

    var dynRows = Math.max(EXPORT_ROWS, Math.ceil(items.length / EXPORT_COLS));
    var dynH = dynRows > EXPORT_ROWS ? (EXPORT_H + (dynRows - EXPORT_ROWS) * 84) : EXPORT_H;
    ctx.clearRect(0, 0, EXPORT_W, dynH);
    ctx.fillStyle = '#f7f6f2';
    ctx.fillRect(0, 0, EXPORT_W, dynH);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, EXPORT_W, headerH);
    ctx.fillStyle = '#e2e0d7';
    ctx.fillRect(0, headerH - 2, EXPORT_W, 2);

    var badgeX = margin;
    var badgeY = 42;
    var badgeSize = 96;
    roundRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, 18);
    ctx.fillStyle = '#e8f1ed';
    ctx.fill();
    if (sectImage) {
      ctx.drawImage(sectImage, badgeX + 8, badgeY + 8, badgeSize - 16, badgeSize - 16);
    } else {
      ctx.fillStyle = '#3c6e5e';
      ctx.font = '600 40px ' + font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(role.sect ? role.sect.slice(0, 1) : '剑', badgeX + badgeSize / 2, badgeY + badgeSize / 2);
    }

    var titleX = margin + badgeSize + 24;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#26251f';
    ctx.font = '600 46px ' + font;
    ctx.fillText('秘境特殊掉落', titleX, 88);
    ctx.fillStyle = '#6e6c62';
    ctx.font = '24px ' + font;
    ctx.fillText('剑网3 · 挂件图鉴 · 收集进度', titleX, 132);

    var roleX = 1000;
    ctx.fillStyle = '#98968c';
    ctx.font = '22px ' + font;
    ctx.fillText('角色', roleX, 72);
    ctx.fillStyle = '#26251f';
    ctx.font = '600 36px ' + font;
    ctx.fillText(role.name || '未命名角色', roleX, 116);
    ctx.fillStyle = '#6e6c62';
    ctx.font = '22px ' + font;
    ctx.fillText((role.sect ? role.sect + ' · ' : '') + (role.server || '未设置区服'), roleX, 152);

    var total = items.length;
    var percent = total ? Math.round(ownedCount / total * 100) : 0;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#3c6e5e';
    ctx.font = '600 48px ' + font;
    ctx.fillText(ownedCount + ' / ' + total, EXPORT_W - margin, 82);
    ctx.fillStyle = '#6e6c62';
    ctx.font = '24px ' + font;
    ctx.fillText('已获得 · ' + percent + '%', EXPORT_W - margin, 122);
    ctx.textAlign = 'left';

    var barX = EXPORT_W - margin - 1000;
    var barY = 142;
    var barW = 1000;
    var barH = 14;
    roundRectPath(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = '#e8f1ed';
    ctx.fill();
    if (ownedCount > 0 && total > 0) {
      roundRectPath(ctx, barX, barY, Math.max(barH, barW * ownedCount / total), barH, barH / 2);
      ctx.fillStyle = '#3c6e5e';
      ctx.fill();
    }

    var gridX = margin;
    var gridY = headerH + 30;
    var gridW = EXPORT_W - margin * 2;
    var gridH = dynH - gridY - footerH;
    var cellW = gridW / EXPORT_COLS;
    var cellH = gridH / dynRows;
    var iconSize = 52;

    items.forEach(function (item, index) {
      var col = index % EXPORT_COLS;
      var row = Math.floor(index / EXPORT_COLS);
      var x = gridX + col * cellW;
      var y = gridY + row * cellH;
      var owned = exportItemOwned(item);

      roundRectPath(ctx, x + 3, y + 3, cellW - 6, cellH - 6, 10);
      ctx.fillStyle = owned ? '#ffffff' : '#f0efea';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = owned ? '#cfe0d7' : '#e4e2da';
      ctx.stroke();

      var iconX = x + (cellW - iconSize) / 2;
      var iconY = y + 6;
      var iconUrl = item.iconId
        ? 'https://icon.jx3box.com/icon/' + encodeURIComponent(item.iconId) + '.png'
        : '';
      var img = iconUrl ? images[iconUrl] : null;
      if (img) {
        ctx.save();
        if (!owned) {
          if ('filter' in ctx) ctx.filter = 'grayscale(1) opacity(0.35)';
          else ctx.globalAlpha = 0.3;
        }
        ctx.drawImage(img, iconX, iconY, iconSize, iconSize);
        ctx.restore();
      } else {
        drawPlaceholderIcon(ctx, iconX, iconY, iconSize, owned);
      }

      ctx.fillStyle = owned ? '#26251f' : '#98968c';
      ctx.font = '17px ' + font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      var label = (item.star ? '★' : '') + item.name;
      ctx.fillText(fitCanvasText(ctx, label, cellW - 16), x + cellW / 2, y + cellH - 10);
    });

    var footerY = dynH - footerH;
    ctx.fillStyle = '#e2e0d7';
    ctx.fillRect(0, footerY, EXPORT_W, 2);
    ctx.fillStyle = '#6e6c62';
    ctx.font = '22px ' + font;
    ctx.textAlign = 'left';
    ctx.fillText('秘境特殊掉落 · 剑网3挂件图鉴', margin, footerY + 48);
    ctx.fillStyle = '#98968c';
    ctx.font = '20px ' + font;
    ctx.textAlign = 'right';
    ctx.fillText('来源：JX3-LootBook', EXPORT_W - margin, footerY + 48);
  }

  function closeExportModal() {
    exportGeneration++;
    exportBusy = false;
    els.exportImageModal.hidden = true;
    els.downloadExportImageBtn.disabled = true;
  }

  function openExportModal() {
    if (exportBusy) return;
    exportBusy = true;
    var generation = ++exportGeneration;
    exportFullCanvas = null;
    els.downloadExportImageBtn.disabled = true;
    els.exportStatus.textContent = '准备生成…';
    els.exportImageModal.hidden = false;

    var items = exportItemsInOrder();
    var role = currentRole() || {};
    var dynRows = Math.max(EXPORT_ROWS, Math.ceil(items.length / EXPORT_COLS));
    var dynH = dynRows > EXPORT_ROWS ? (EXPORT_H + (dynRows - EXPORT_ROWS) * 84) : EXPORT_H;
    var titleEl = document.getElementById('exportImageModalTitle');
    if (titleEl) titleEl.textContent = '导出图片 · ' + EXPORT_W + ' × ' + dynH;

    var iconUrls = {};
    items.forEach(function (item) {
      if (item.iconId) iconUrls['https://icon.jx3box.com/icon/' + encodeURIComponent(item.iconId) + '.png'] = true;
    });
    var urls = Object.keys(iconUrls);

    loadSectIconsData().then(function (sectMap) {
      if (generation !== exportGeneration) return null;
      var sectUrl = role.sect && sectMap ? (sectMap[role.sect] || '') : '';
      var totalJobs = urls.length + (sectUrl ? 1 : 0);
      var doneJobs = 0;
      function tick() {
        doneJobs++;
        if (generation === exportGeneration) {
          els.exportStatus.textContent = '正在加载图标 ' + doneJobs + ' / ' + totalJobs + '…';
        }
      }

      return preloadImages(urls, 'anonymous', tick).then(function (images) {
        if (generation !== exportGeneration) return null;
        return preloadImages(sectUrl ? [sectUrl] : [], null, tick).then(function (sectImages) {
          if (generation !== exportGeneration) return null;
          els.exportStatus.textContent = '正在绘制图片…';
          return new Promise(function (resolve) { setTimeout(resolve, 0); }).then(function () {
            if (generation !== exportGeneration) return null;
            var canvas = document.createElement('canvas');
            canvas.width = EXPORT_W;
            canvas.height = dynH;
            var ctx = canvas.getContext('2d');
            if (dynH !== EXPORT_H) {
              ctx.fillStyle = '#f7f6f2';
              ctx.fillRect(0, 0, EXPORT_W, dynH);
            }
            var ownedCount = items.reduce(function (n, item) { return n + (exportItemOwned(item) ? 1 : 0); }, 0);
            exportLastContext = { items: items, role: role, ownedCount: ownedCount };
            drawExportCard(ctx, items, role, images, sectUrl ? sectImages[sectUrl] : null, ownedCount);

            var preview = els.exportPreviewCanvas;
            var previewH = Math.round(preview.width * dynH / EXPORT_W);
            if (preview.height !== previewH) preview.height = previewH;
            var pctx = preview.getContext('2d');
            pctx.clearRect(0, 0, preview.width, preview.height);
            pctx.drawImage(canvas, 0, 0, preview.width, preview.height);

            exportFullCanvas = canvas;
            exportBusy = false;
            els.downloadExportImageBtn.disabled = false;
            var failedCount = urls.reduce(function (n, u) { return n + (images[u] ? 0 : 1); }, 0);
            els.exportStatus.textContent = '已生成：' + items.length + ' 项，已获得 ' + ownedCount + ' 项' +
              (failedCount ? '（' + failedCount + ' 个图标超时或不可用，已用占位符）' : '') + '。点击「下载 PNG」保存。';
            return null;
          });
        });
      });
    }).catch(function (e) {
      if (generation !== exportGeneration) return;
      exportBusy = false;
      els.exportStatus.textContent = '生成失败：' + (e && e.message ? e.message : '未知错误');
      showToast('图片生成失败');
    });
  }

  function downloadExportImage() {
    if (!exportFullCanvas) return;
    els.downloadExportImageBtn.disabled = true;
    function saveBlob(blob) {
      if (!blob) {
        els.downloadExportImageBtn.disabled = false;
        showToast('导出失败，请重试');
        return;
      }
      try {
        var url = URL.createObjectURL(blob);
        var role = currentRole() || {};
        var safeName = (role.name || '角色').replace(/[\\/:*?"<>|]/g, '_');
        var link = document.createElement('a');
        link.href = url;
        link.download = 'jx3-lootbook-' + safeName + '-' + new Date().toISOString().slice(0, 10) + '.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('图片已导出');
      } catch (e) {
        showToast('导出失败：' + (e && e.message ? e.message : '浏览器不支持'));
      }
      els.downloadExportImageBtn.disabled = false;
    }
    try {
      exportFullCanvas.toBlob(saveBlob, 'image/png');
    } catch (e) {
      var message = String(e && e.message ? e.message : e);
      if (/taint|security/i.test(message) && exportLastContext) {
        /* 某些浏览器在 file:// 下仍会污染画布：降级为无图标版本再试一次。 */
        var fallbackRows = Math.max(EXPORT_ROWS, Math.ceil(exportLastContext.items.length / EXPORT_COLS));
        var fallbackH = fallbackRows > EXPORT_ROWS ? (EXPORT_H + (fallbackRows - EXPORT_ROWS) * 84) : EXPORT_H;
        var plain = document.createElement('canvas');
        plain.width = EXPORT_W;
        plain.height = fallbackH;
        drawExportCard(plain.getContext('2d'), exportLastContext.items, exportLastContext.role, {}, null, exportLastContext.ownedCount);
        exportFullCanvas = plain;
        els.exportStatus.textContent = '已改用无图标版本生成，点击「下载 PNG」保存。';
        try {
          plain.toBlob(saveBlob, 'image/png');
          return;
        } catch (e2) {
          message = String(e2 && e2.message ? e2.message : e2);
        }
      }
      els.downloadExportImageBtn.disabled = false;
      showToast('导出失败：' + message);
    }
  }

  function roleKey(role) {
    return [role.sect || '', role.name || '', role.server || ''].join('\u0001');
  }

  function cloneMap(obj) {
    var out = {};
    Object.keys(obj || {}).forEach(function (key) { out[key] = obj[key]; });
    return out;
  }

  /* 同一「门派+角色名+区服」的多个导入条目先合成一份快照 */
  function collectImportRoles(roles) {
    var groups = {};
    var order = [];
    roles.forEach(function (role) {
      var key = roleKey(role);
      if (!groups[key]) {
        groups[key] = {
          key: key,
          sect: role.sect || '',
          name: role.name || '',
          server: role.server || '',
          owned: {},
          notes: {}
        };
        order.push(key);
      }
      var target = groups[key];
      Object.keys(role.owned).forEach(function (id) { target.owned[id] = true; });
      Object.keys(role.notes).forEach(function (id) { target.notes[id] = role.notes[id]; });
    });
    return order.map(function (key) { return groups[key]; });
  }

  function buildImportPlan(roles) {
    var localByKey = {};
    state.profiles.roles.forEach(function (role) {
      var key = roleKey(role);
      if (!localByKey[key]) localByKey[key] = role;
    });
    return collectImportRoles(roles).map(function (incoming) {
      return { incoming: incoming, local: localByKey[incoming.key] || null, mode: 'merge' };
    });
  }

  function openImportModal(plan) {
    state.pendingImport = plan;
    var matched = plan.filter(function (item) { return !!item.local; }).length;
    var added = plan.length - matched;
    els.importSummary.textContent = '文件含 ' + plan.length + ' 个角色：新增 ' + added + ' 个，与本地同名 ' + matched +
      ' 个（可逐个选择合并或覆盖）。本地其余角色不受影响，当前角色保持不变。';
    els.importRoleList.innerHTML = plan.map(function (item, index) {
      var incoming = item.incoming;
      var meta = (incoming.sect ? incoming.sect + ' · ' : '') + (incoming.server || '未填区服');
      var counts = Object.keys(incoming.owned).length + ' 件已获得 / ' + Object.keys(incoming.notes).length + ' 条备注';
      var action = item.local
        ? '<div class="import-role-choice">' +
            '<label><input type="radio" name="import-mode-' + index + '" value="merge" checked> 合并（保留本地，同键备注以导入为准）</label>' +
            '<label><input type="radio" name="import-mode-' + index + '" value="overwrite"> 覆盖（按导入快照替换）</label>' +
          '</div>'
        : '<span class="import-role-badge">新增</span>';
      return '<div class="import-role-item" data-import-index="' + index + '">' +
        '<div class="import-role-name">' + escapeHtml(incoming.name || '未命名角色') +
          ' <span class="import-role-meta">' + escapeHtml(meta) + ' · ' + counts + '</span></div>' +
        action + '</div>';
    }).join('');
    els.importModal.hidden = false;
  }

  function closeImportModal() {
    els.importModal.hidden = true;
    state.pendingImport = null;
  }

  function applyImport() {
    var plan = state.pendingImport;
    if (!plan) return;
    var added = 0;
    var merged = 0;
    var overwritten = 0;
    plan.forEach(function (item, index) {
      if (!item.local) {
        var role = newRole(item.incoming.sect, item.incoming.name, item.incoming.server);
        role.owned = cloneMap(item.incoming.owned);
        role.notes = cloneMap(item.incoming.notes);
        state.profiles.roles.push(role);
        added++;
        return;
      }
      var checked = els.importRoleList.querySelector('input[name="import-mode-' + index + '"]:checked');
      var mode = checked ? checked.value : 'merge';
      if (mode === 'overwrite') {
        item.local.owned = cloneMap(item.incoming.owned);
        item.local.notes = cloneMap(item.incoming.notes);
        overwritten++;
      } else {
        Object.keys(item.incoming.owned).forEach(function (id) { item.local.owned[id] = true; });
        Object.keys(item.incoming.notes).forEach(function (id) { item.local.notes[id] = item.incoming.notes[id]; });
        merged++;
      }
    });
    var active = currentRole();
    state.owned = active.owned;
    state.notes = active.notes;
    expandOwnedGroups();
    saveProfiles();
    renderRoleUI();
    syncProgressUI();
    closeImportModal();
    showToast('导入完成：新增 ' + added + ' 个，合并 ' + merged + ' 个，覆盖 ' + overwritten + ' 个');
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
    var mergedOverrides = {};
    if (data.mergedOverrides && typeof data.mergedOverrides === 'object' && !Array.isArray(data.mergedOverrides)) {
      Object.keys(data.mergedOverrides).forEach(function (k) {
        if (isMergedId(data.mergedOverrides[k])) mergedOverrides[k] = data.mergedOverrides[k];
      });
    }
    return { format: 'jx3-lootbook', version: 2, activeId: activeId, mergedOverrides: mergedOverrides, roles: roles };
  }

  els.exportBtn.addEventListener('click', exportData);
  els.exportImageBtn.addEventListener('click', openExportModal);
  els.closeExportImageBtn.addEventListener('click', closeExportModal);
  els.cancelExportImageBtn.addEventListener('click', closeExportModal);
  els.exportImageModal.addEventListener('click', function (event) {
    if (event.target === els.exportImageModal) closeExportModal();
  });
  els.downloadExportImageBtn.addEventListener('click', downloadExportImage);
  els.importBtn.addEventListener('click', function () { els.importFile.click(); });
  els.importFile.addEventListener('change', function () {
    var file = els.importFile.files && els.importFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = parseImport(String(reader.result));
        if (parsed.mergedOverrides && Object.keys(parsed.mergedOverrides).length) {
          Object.keys(parsed.mergedOverrides).forEach(function (k) {
            state.mergedOverrides[k] = parsed.mergedOverrides[k];
          });
          saveMergedOverrides();
        }
        openImportModal(buildImportPlan(parsed.roles));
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
  els.closeImportBtn.addEventListener('click', function () {
    closeImportModal();
    els.importFile.value = '';
  });
  els.cancelImportBtn.addEventListener('click', function () {
    closeImportModal();
    els.importFile.value = '';
  });
  els.confirmImportBtn.addEventListener('click', applyImport);

  /* ---------- Boot ---------- */
  buildIndex();
  rebuildSearchHaystacks();
  expandOwnedGroups();
  if (state.migratedOnBoot) saveProfiles();
  render();
  renderRoleUI();
  applyFilter();
  updateToggleAllLabel();
})();
