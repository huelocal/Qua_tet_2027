let currentUser = null;
let db = { gift: [], trip: [] };
let currentTab = 'gift';

function getUnitGroupMap() {
  const map = {};
  if (typeof ACCOUNTS !== 'undefined' && Array.isArray(ACCOUNTS)) {
    ACCOUNTS.forEach(acc => {
      if (acc.role === 'cdcs' && acc.unit) {
        map[acc.unit] = acc.group || '';
      }
    });
  }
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

function switchTab(tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderAll();
}

function getFilteredRows() {
  const searchEl = document.getElementById('searchInput');
  const filterEl = document.getElementById('statusFilter');
  const q = (searchEl ? searchEl.value : '').toLowerCase().trim();
  const status = filterEl ? filterEl.value : 'ALL';
  const dupCounts = getDuplicateCounts(db);
  const groupMap = getUnitGroupMap();

  return (db[currentTab] || []).filter(r => {
    const isDup = dupCounts[dupKey(r)] > 1;
    if (status === 'DUP' && !isDup) return false;
    if (status === 'OK' && isDup) return false;
    if (!q) return true;
    const grp = r.group || groupMap[r.unit] || '';
    return `${r.name || ''} ${r.cccd || ''} ${r.unit || ''} ${grp}`.toLowerCase().includes(q);
  });
}

function renderTable() {
  const head = document.getElementById('tableHead');
  const body = document.getElementById('tableBody');
  const rows = getFilteredRows();
  const dupCounts = getDuplicateCounts(db);
  const groupMap = getUnitGroupMap();

  if (currentTab === 'gift') {
    head.innerHTML = `
      <tr>
        <th>STT</th>
        <th>Đơn vị</th>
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
      const grp = r.group || groupMap[r.unit] || '-';
      return `
        <tr class="${isDup ? 'dup-row' : ''}">
          <td>${i + 1}</td>
          <td>${escapeHtml(r.unit || '-')}</td>
          <td>${escapeHtml(grp)}</td>
          <td><strong>${escapeHtml(r.name || '')}</strong></td>
          <td>${escapeHtml(r.dob || '')}</td>
          <td>${escapeHtml(r.cccd || '')}</td>
          <td>${escapeHtml(r.note || '-')}</td>
          <td>${escapeHtml(r.bank || '-')}</td>
          <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="9" style="text-align:center;color:#64748b;">Không có dữ liệu phù hợp</td></tr>';
  } else {
    head.innerHTML = `
      <tr>
        <th>STT</th>
        <th>Đơn vị</th>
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
      const grp = r.group || groupMap[r.unit] || '-';
      return `
        <tr class="${isDup ? 'dup-row' : ''}">
          <td>${i + 1}</td>
          <td>${escapeHtml(r.unit || '-')}</td>
          <td>${escapeHtml(grp)}</td>
          <td><strong>${escapeHtml(r.name || '')}</strong></td>
          <td>${escapeHtml(r.dob || '')}</td>
          <td>${escapeHtml(r.cccd || '')}</td>
          <td>${escapeHtml(r.phone || '-')}</td>
          <td>${escapeHtml(r.route || '-')}</td>
          <td>${escapeHtml(r.pickup || '-')}</td>
          <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="10" style="text-align:center;color:#64748b;">Không có dữ liệu phù hợp</td></tr>';
  }
}

function renderAll() {
  if (!currentUser) return;
  const giftList = db.gift || [];
  const tripList = db.trip || [];
  const allRows = [...giftList, ...tripList];
  const dupCounts = getDuplicateCounts(db);
  const totalDup = allRows.filter(r => dupCounts[dupKey(r)] > 1).length;
  const submittedUnits = new Set(allRows.map(r => (r.unit || '').trim()).filter(Boolean));
  const totalUnits = getTotalUnitsCount();

  document.getElementById('statGift').innerText = giftList.length;
  document.getElementById('statTrip').innerText = tripList.length;
  document.getElementById('statDup').innerText = totalDup;
  document.getElementById('statUnits').innerText = `${submittedUnits.size} / ${totalUnits}`;
  renderTable();
}

function exportAllExcel() {
  if (typeof XLSX === 'undefined') return;
  const dupCounts = getDuplicateCounts(db);
  const groupMap = getUnitGroupMap();
  const rows = getFilteredRows().map((r, idx) => {
    const isDup = dupCounts[dupKey(r)] > 1;
    const base = {
      'STT': idx + 1,
      'Đơn vị': r.unit || '',
      'Cụm quản lý': r.group || groupMap[r.unit] || '',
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
  subscribeDB(nextDB => {
    db = nextDB || { gift: [], trip: [] };
    renderAll();
  });
})();
