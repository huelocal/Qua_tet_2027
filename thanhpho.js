let currentUser = null;
let db = { gift: [], trip: [] };
let currentTab = 'gift';
let parentAssignments = {};

function getUnitMetaMap() {
  const map = {};
  if (typeof ACCOUNTS !== 'undefined' && Array.isArray(ACCOUNTS)) {
    ACCOUNTS.forEach(acc => {
      if (acc.role === 'cdcs') {
        if (acc.unit) {
          map[acc.unit.toLowerCase()] = {
            username: String(acc.username || '').trim().toUpperCase(),
            group: acc.group || ''
          };
        }
        if (acc.username) {
          map[String(acc.username).trim().toUpperCase()] = {
            username: String(acc.username).trim().toUpperCase(),
            unit: acc.unit || '',
            group: acc.group || ''
          };
        }
      }
    });
  }
  return map;
}

function getParentAccountsList() {
  if (typeof PARENT_ACCOUNTS !== 'undefined' && Array.isArray(PARENT_ACCOUNTS)) {
    return PARENT_ACCOUNTS;
  }
  if (typeof ACCOUNTS !== 'undefined' && Array.isArray(ACCOUNTS)) {
    return ACCOUNTS.filter(a => a.role === 'parent');
  }
  return [];
}

function getParentNameMap() {
  const map = {};
  getParentAccountsList().forEach(p => {
    const u = String(p.username || '').trim().toUpperCase();
    if (u) map[u] = p.fullName || p.unit || u;
  });
  return map;
}

function getTotalUnitsCount() {
  if (typeof ALL_UNITS !== 'undefined' && Array.isArray(ALL_UNITS) && ALL_UNITS.length > 0) {
    return ALL_UNITS.length;
  }
  if (typeof ACCOUNTS !== 'undefined' && Array.isArray(ACCOUNTS)) {
    const cdcsCount = ACCOUNTS.filter(a => a.role === 'cdcs').length;
    if (cdcsCount > 0) return cdcsCount;
  }
  return 499;
}

function resolveRowParentInfo(r) {
  const metaMap = getUnitMetaMap();
  const parentNameMap = getParentNameMap();
  const childCode = String((r && (r.createdBy || r.username)) || '').trim().toUpperCase();
  const unitKey = String((r && r.unit) || '').trim().toLowerCase();
  const unitMeta = metaMap[unitKey] || (childCode ? metaMap[childCode] : null);
  const resolvedChildCode = childCode || (unitMeta ? unitMeta.username : '');

  let parentCode = String((r && r.parentId) || '').trim().toUpperCase();
  if (!parentCode && resolvedChildCode && parentAssignments[resolvedChildCode]) {
    parentCode = String(parentAssignments[resolvedChildCode] || '').trim().toUpperCase();
  }

  const parentName = parentCode
    ? (parentNameMap[parentCode] || (r && r.parentName) || parentCode)
    : '';

  return {
    childCode: resolvedChildCode,
    parentCode,
    parentName,
    group: (r && r.group) || (unitMeta ? unitMeta.group : '') || ''
  };
}

function populateParentFilter() {
  const selectEl = document.getElementById('parentFilter');
  if (!selectEl) return;
  const currentVal = selectEl.value || 'ALL';
  const parents = getParentAccountsList();

  selectEl.innerHTML =
    '<option value="ALL">Tất cả Tài khoản mẹ</option>' +
    parents
      .map(p => {
        const code = escapeHtml(p.username);
        const label = escapeHtml(`${p.fullName} (${p.username})`);
        return `<option value="${code}">${label}</option>`;
      })
      .join('') +
    '<option value="UNASSIGNED">Chưa gắn Tài khoản mẹ</option>';

  const hasOption = Array.from(selectEl.options).some(opt => opt.value === currentVal);
  selectEl.value = hasOption ? currentVal : 'ALL';
}

function switchTab(tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderAll();
}

function getFilteredRows() {
  const searchEl = document.getElementById('searchInput');
  const filterEl = document.getElementById('statusFilter');
  const parentEl = document.getElementById('parentFilter');

  const q = (searchEl ? searchEl.value : '').toLowerCase().trim();
  const status = filterEl ? filterEl.value : 'ALL';
  const selectedParent = parentEl ? String(parentEl.value || 'ALL').trim().toUpperCase() : 'ALL';
  const dupCounts = getDuplicateCounts(db);

  return (db[currentTab] || []).filter(r => {
    const isDup = dupCounts[dupKey(r)] > 1;
    if (status === 'DUP' && !isDup) return false;
    if (status === 'OK' && isDup) return false;

    const info = resolveRowParentInfo(r);
    if (selectedParent === 'UNASSIGNED' && info.parentCode) return false;
    if (selectedParent !== 'ALL' && selectedParent !== 'UNASSIGNED' && info.parentCode !== selectedParent) {
      return false;
    }

    if (!q) return true;
    return `${r.name || ''} ${r.cccd || ''} ${r.unit || ''} ${info.group} ${info.parentCode} ${info.parentName} ${info.childCode}`
      .toLowerCase()
      .includes(q);
  });
}

function renderTable() {
  const head = document.getElementById('tableHead');
  const body = document.getElementById('tableBody');
  const rows = getFilteredRows();
  const dupCounts = getDuplicateCounts(db);

  if (currentTab === 'gift') {
    head.innerHTML = `
      <tr>
        <th>STT</th>
        <th>Tài khoản mẹ</th>
        <th>TK con / Đơn vị</th>
        <th>Cụm quản lý</th>
        <th>Họ và tên</th>
        <th>Ngày sinh</th>
        <th>CCCD</th>
        <th>Hoàn cảnh</th>
        <th>STK Ngân hàng</th>
        <th>Trạng thái</th>
      </tr>
    `;
    body.innerHTML = rows.map((r, i) => {
      const isDup = dupCounts[dupKey(r)] > 1;
      const info = resolveRowParentInfo(r);
      const parentText = info.parentCode
        ? `${info.parentName} (${info.parentCode})`
        : 'Chưa chọn TK mẹ';
      const unitText = info.childCode
        ? `${info.childCode} • ${r.unit || '-'}`
        : (r.unit || '-');

      return `
        <tr class="${isDup ? 'dup-row' : ''}">
          <td>${i + 1}</td>
          <td>${escapeHtml(parentText)}</td>
          <td>${escapeHtml(unitText)}</td>
          <td>${escapeHtml(info.group || '-')}</td>
          <td><strong>${escapeHtml(r.name || '')}</strong></td>
          <td>${escapeHtml(r.dob || '')}</td>
          <td>${escapeHtml(r.cccd || '')}</td>
          <td>${escapeHtml(r.note || '-')}</td>
          <td>${escapeHtml(r.bank || '-')}</td>
          <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="10" style="text-align:center;color:#64748b;">Không có dữ liệu phù hợp</td></tr>';
  } else {
    head.innerHTML = `
      <tr>
        <th>STT</th>
        <th>Tài khoản mẹ</th>
        <th>TK con / Đơn vị</th>
        <th>Cụm quản lý</th>
        <th>Họ và tên</th>
        <th>Ngày sinh</th>
        <th>CCCD</th>
        <th>SĐT</th>
        <th>Hành trình</th>
        <th>Điểm đón</th>
        <th>Trạng thái</th>
      </tr>
    `;
    body.innerHTML = rows.map((r, i) => {
      const isDup = dupCounts[dupKey(r)] > 1;
      const info = resolveRowParentInfo(r);
      const parentText = info.parentCode
        ? `${info.parentName} (${info.parentCode})`
        : 'Chưa chọn TK mẹ';
      const unitText = info.childCode
        ? `${info.childCode} • ${r.unit || '-'}`
        : (r.unit || '-');

      return `
        <tr class="${isDup ? 'dup-row' : ''}">
          <td>${i + 1}</td>
          <td>${escapeHtml(parentText)}</td>
          <td>${escapeHtml(unitText)}</td>
          <td>${escapeHtml(info.group || '-')}</td>
          <td><strong>${escapeHtml(r.name || '')}</strong></td>
          <td>${escapeHtml(r.dob || '')}</td>
          <td>${escapeHtml(r.cccd || '')}</td>
          <td>${escapeHtml(r.phone || '-')}</td>
          <td>${escapeHtml(r.route || '-')}</td>
          <td>${escapeHtml(r.pickup || '-')}</td>
          <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="11" style="text-align:center;color:#64748b;">Không có dữ liệu phù hợp</td></tr>';
  }
}

function renderAll() {
  if (!currentUser) return;
  const giftList = db.gift || [];
  const tripList = db.trip || [];
  const allRows = [...giftList, ...tripList];
  const dupCounts = getDuplicateCounts(db);
  const totalDup = allRows.filter(r => dupCounts[dupKey(r)] > 1).length;

  const submittedChildUnderParent = new Set();
  const activeParentAccounts = new Set();

  allRows.forEach(r => {
    const info = resolveRowParentInfo(r);
    if (info.parentCode) {
      activeParentAccounts.add(info.parentCode);
      const key = info.childCode || String(r.unit || '').trim().toLowerCase();
      if (key) submittedChildUnderParent.add(key);
    }
  });

  const totalUnits = getTotalUnitsCount();
  const totalParents = getParentAccountsList().length || 9;

  document.getElementById('statGift').innerText = giftList.length;
  document.getElementById('statTrip').innerText = tripList.length;
  document.getElementById('statDup').innerText = totalDup;
  document.getElementById('statUnits').innerText =
    `${submittedChildUnderParent.size} / ${totalUnits} (${activeParentAccounts.size}/${totalParents} TK mẹ)`;
  renderTable();
}

function exportAllExcel() {
  if (typeof XLSX === 'undefined') return;
  const dupCounts = getDuplicateCounts(db);
  const rows = getFilteredRows().map((r, idx) => {
    const isDup = dupCounts[dupKey(r)] > 1;
    const info = resolveRowParentInfo(r);
    const base = {
      'STT': idx + 1,
      'Mã TK mẹ': info.parentCode || '',
      'Tên Tài khoản mẹ': info.parentName || 'Chưa chọn TK mẹ',
      'Mã TK con': info.childCode || '',
      'Đơn vị': r.unit || '',
      'Cụm quản lý': info.group || '',
      'Họ và tên': r.name || '',
      'Ngày sinh': r.dob || '',
      'CCCD': r.cccd || ''
    };
    if (currentTab === 'gift') {
      return {
        ...base,
        'Hoàn cảnh': r.note || '',
        'STK Ngân hàng': r.bank || '',
        'Trạng thái': isDup ? 'Trùng lặp' : 'Hợp lệ'
      };
    }
    return {
      ...base,
      'SĐT': r.phone || '',
      'Hành trình': r.route || '',
      'Điểm đón': r.pickup || '',
      'Thời gian': r.time || '',
      'Trạng thái': isDup ? 'Trùng lặp' : 'Hợp lệ'
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, currentTab === 'gift' ? 'QuaKhoKhan' : 'TauXeTet');
  XLSX.writeFile(wb, `TongHop_ToanTP_Hue_${currentTab}.xlsx`);
}

(function initPage() {
  currentUser = requireAuth('thanhpho');
  if (!currentUser) return;
  document.getElementById('userBadge').innerText = `${currentUser.username} • ${currentUser.fullName}`;
  populateParentFilter();

  if (typeof subscribeParentAssignments === 'function') {
    subscribeParentAssignments(nextAssignments => {
      parentAssignments = nextAssignments || {};
      renderAll();
    });
  }

  subscribeDB(nextDB => {
    db = nextDB || { gift: [], trip: [] };
    renderAll();
  });
})();
