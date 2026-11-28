(function () {
  'use strict';

  if (!window.LOOT_DATA) {
    document.getElementById('sections').textContent = '数据加载失败，请确认 assets/js/data.js 存在。';
    return;
  }

  var COOKIE_KEY = 'jx3loot_owned';
  var STORE_KEY = 'jx3loot_owned';
  var COOKIE_DAYS = 365;

  var state = {
    owned: loadOwned(),
    query: '',
    quick: 'all',
    part: 'all',
    collapsedSections: new Set(),
    collapsedGroups: new Set(),
    filtering: false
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
    sourceName: document.getElementById('sourceName'),
    lead: document.getElementById('leadText'),
    toast: document.getElementById('toast'),
    sidebar: document.getElementById('sidebar'),
    backdrop: document.getElementById('backdrop'),
    menuBtn: document.getElementById('menuBtn'),
    toggleAllBtn: document.getElementById('toggleAllBtn')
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

  /* ---------- Owned-state persistence ---------- */
  function readCookie() {
    try {
      var parts = document.cookie.split(';');
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (p.indexOf(COOKIE_KEY + '=') === 0) {
          return decodeURIComponent(p.slice(COOKIE_KEY.length + 1));
        }
      }
    } catch (e) { /* file:// or privacy mode */ }
    return null;
  }

  function writeCookie(value) {
    try {
      document.cookie = COOKIE_KEY + '=' + encodeURIComponent(value) + '; path=/; max-age=' + (COOKIE_DAYS * 86400) + '; SameSite=Lax';
    } catch (e) { /* ignore */ }
  }

  function loadOwned() {
    var raw = readCookie();
    if (raw === null || raw === undefined) {
      try { raw = window.localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
    }
    var ids = {};
    if (raw) {
      raw.split(',').forEach(function (part) {
        var n = parseInt(part, 10);
        if (!isNaN(n) && n > 0) ids[n] = true;
      });
    }
    return ids;
  }

  function saveOwned() {
    var value = Object.keys(state.owned).map(Number).sort(function (a, b) { return a - b; }).join(',');
    writeCookie(value);
    try { window.localStorage.setItem(STORE_KEY, value); } catch (e) { /* ignore */ }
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
      group.items.push(item);
    });
    var all = [];
    view.sections.forEach(function (s) { s.groups.forEach(function (g) { all = all.concat(g.items); }); });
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
    view.sections.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.items.forEach(function (item) { itemIndex[item.id] = { item: item, group: g.title, section: s.title }; });
      });
    });
  }
  function findItem(id) { return itemIndex[id] ? itemIndex[id].item : null; }

  /* ---------- Rendering ---------- */
  function itemNameHtml(item) {
    var html = highlight(item.name, state.query);
    if (item.star) html += ' <span class="star" title="特效挂件">★</span>';
    if (item.variant) html += ' <span class="badge variant">改款</span>';
    if (item.manual) html += ' <span class="badge manual">手动</span>';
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
          '<thead><tr><th class="col-owned"></th><th class="col-name">特殊掉落</th><th class="col-part">部位</th><th class="col-boss">首领</th><th class="col-note">备注</th></tr></thead>' +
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
    els.lead.textContent = '共 ' + totalCount() + ' 件挂件条目（含 ' + view.meta.counts.variants + ' 件改款），按资料原顺序编排。勾选状态保存在本机 cookie，重新访问自动恢复。';
    els.sourceNote.textContent = '生成时间：' + view.meta.generated;
    els.sourceName.textContent = view.meta.source;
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
    var n = Object.keys(state.owned).length;
    els.progressLabel.textContent = n + ' / ' + totalCount();
    els.progressFill.style.width = (totalCount() ? (n / totalCount()) * 100 : 0) + '%';
  }

  /* ---------- Filtering ---------- */
  function itemMatches(item) {
    if (state.quick === 'star' && !item.star) return false;
    if (state.quick === 'variant' && !item.variant) return false;
    if (state.quick === 'missing' && state.owned[item.id]) return false;
    if (state.part !== 'all' && item.part !== state.part) return false;
    if (state.query) {
      var haystack = [item.name, item.boss, item.part, item.note].join(' ').toLowerCase();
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
    if (cb.checked) state.owned[id] = true;
    else delete state.owned[id];
    cb.closest('tr').classList.toggle('is-owned', cb.checked);
    saveOwned();
    updateProgress();
    if (state.quick === 'missing') applyFilter();
  });

  els.sections.addEventListener('click', function (event) {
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

  /* ---------- Events: filters ---------- */
  els.toc.addEventListener('click', closeSidebar);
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
    if (!window.confirm('确定清空本机的已获得记录吗？此操作不可撤销。')) return;
    state.owned = {};
    saveOwned();
    document.querySelectorAll('.owned-check').forEach(function (cb) {
      cb.checked = false;
      cb.closest('tr').classList.remove('is-owned');
    });
    updateProgress();
    applyFilter();
    showToast('已清空勾选记录');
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

  /* ---------- Mobile sidebar ---------- */
  function openSidebar() {
    els.sidebar.classList.add('open');
    els.backdrop.hidden = false;
    els.menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    els.sidebar.classList.remove('open');
    els.backdrop.hidden = true;
    els.menuBtn.setAttribute('aria-expanded', 'false');
  }
  els.menuBtn.addEventListener('click', function () {
    if (els.sidebar.classList.contains('open')) closeSidebar(); else openSidebar();
  });
  document.getElementById('closeSidebarBtn').addEventListener('click', closeSidebar);
  els.backdrop.addEventListener('click', closeSidebar);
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
    if (e.key === 'Escape') closeSidebar();
  });

  /* ---------- Boot ---------- */
  render();
  applyFilter();
  updateToggleAllLabel();
})();
