let currentUser = null;
let db = { gift: [], trip: [] };
let currentTab = 'gift';
let editingRecordId = null;

function switchTab(tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderForm();
  renderAll();
}

function getActiveParentInfo() {
  const selectEl = document.getElementById('selectParentAccount');
  const selectedVal = selectEl ? selectEl.value.trim() : '';
  if (selectedVal) {
    const parents = typeof PARENT_ACCOUNTS !== 'undefined' && Array.isArray(PARENT_ACCOUNTS)
      ? PARENT_ACCOUNTS
      : [];
    const found = parents.find(p => String(p.username).toUpperCase() === selectedVal.toUpperCase());
    if (found) return found;
  }
  if (currentUser && typeof getChildSelectedParent === 'function') {
    return getChildSelectedParent(currentUser.username) || null;
  }
  return null;
}

function ensureParentSelected() {
  const parent = getActiveParentInfo();
  if (!parent) {
    alert('Vui lòng chọn "Cơ Sở quản lý" (tài khoản mẹ) ở phía trên trước khi lưu hoặc nhập dữ liệu!');
    const selectEl = document.getElementById('selectParentAccount');
    const cardEl = document.getElementById('parentSelectorCard');
    if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (selectEl) selectEl.focus();
    return null;
  }
  return parent;
}

function renderForm() {
  const title = document.getElementById('formTitle');
  const container = document.getElementById('formFields');
  if (!title || !container) return;

  if (currentTab === 'gift') {
    title.innerText = 'Kê khai danh sách: Quà đoàn viên khó khăn';
    container.innerHTML = `
      <div class="form-group"><label>Họ và tên *</label><input id="f_name" required placeholder="Nguyễn Văn A" /></div>
      <div class="form-group"><label>Đơn vị *</label><input id="f_unit" value="${escapeHtml(currentUser ? currentUser.unit : '')}" readonly /></div>
      <div class="form-group"><label>Số tài khoản của cá nhân đoàn viên, tên ngân hàng *</label><input id="f_bank" required placeholder="STK - Tên ngân hàng" /></div>
      <div class="form-group">
        <label>Tiêu chí 1</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="f_c1" /> Có áp dụng Tiêu chí 1
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí 2</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="f_c2" /> Có áp dụng Tiêu chí 2
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí 3</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="f_c3" /> Có áp dụng Tiêu chí 3
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí đặc biệt khó khăn</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="f_special" /> Có áp dụng Tiêu chí đặc biệt khó khăn
        </label>
      </div>
      <div class="form-group"><label>Hoàn cảnh gia đình *</label><input id="f_note" required placeholder="Đối tượng và tiêu chí quy định tại Công văn hướng dẫn, hoàn cảnh ghi cụ thể, không ghi chung chung" /></div>
    `;
  } else {
    title.innerText = 'Kê khai danh sách: Chuyến tàu, xe Công đoàn';
    container.innerHTML = `
      <div class="form-group"><label>Họ và tên *</label><input id="f_name" required placeholder="Nguyễn Văn A" /></div>
      <div class="form-group"><label>Ngày sinh *</label><input id="f_dob" type="date" required /></div>
      <div class="form-group"><label>Số CCCD *</label><input id="f_cccd" required placeholder="12 số" /></div>
      <div class="form-group"><label>Số điện thoại *</label><input id="f_phone" required placeholder="09xx..." /></div>
      <div class="form-group"><label>Người thân đi cùng</label><input id="f_relative" placeholder="VD: 1 vợ, 1 con" /></div>
      <div class="form-group"><label>Hành trình / Điểm đến *</label><input id="f_route" required placeholder="Huế - Nghệ An" /></div>
      <div class="form-group"><label>Điểm đón trung chuyển</label><input id="f_pickup" placeholder="Bến xe phía Bắc Huế / KCN Phú Bài" /></div>
      <div class="form-group"><label>Thời gian khởi hành</label><input id="f_time" type="datetime-local" /></div>
    `;
  }
}

function isCriteriaChecked(val) {
  if (typeof val === 'boolean') return val;
  const s = String(val || '').trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'x' || s === 'có' || s === 'co' || s === '✓' || s === '✔';
}

function formatCriteriaDisplay(val) {
  return isCriteriaChecked(val) ? '✓ Có' : '-';
}

function getGiftDupKey(r) {
  const c = (r.cccd || '').trim();
  const d = (r.dob || '').trim();
  if (c || d) return `${c}_${d}`;
  return `${(r.name || '').trim().toLowerCase()}_${(r.bank || '').trim().toLowerCase()}`;
}

function getGiftDuplicateCounts() {
  const counts = {};
  (db.gift || []).forEach(r => {
    const k = getGiftDupKey(r);
    if (k && k !== '_') counts[k] = (counts[k] || 0) + 1;
  });
  return counts;
}

async function saveUpdatedRecordFB(tab, id, updatedData) {
  if (typeof updateRecordFB === 'function') {
    return await updateRecordFB(tab, id, updatedData);
  }
  if (typeof firebase !== 'undefined' && firebase.database) {
    await firebase.database().ref(`${tab}/${id}`).update(updatedData);
    return;
  }
  await addRecordFB(tab, updatedData);
  await deleteRecordFB(tab, id);
}

function openEditRecord(id) {
  const list = db[currentTab] || [];
  const item = list.find(r => String(r.id) === String(id));
  const fieldsEl = document.getElementById('editFormFields');
  const modalEl = document.getElementById('editModal');
  const titleEl = document.getElementById('editModalTitle');
  const msgEl = document.getElementById('editMsg');
  if (!item || !fieldsEl || !modalEl) return;

  editingRecordId = item.id;
  if (msgEl) msgEl.innerText = '';

  if (currentTab === 'gift') {
    if (titleEl) titleEl.innerText = 'Sửa hồ sơ: Quà đoàn viên khó khăn';
    fieldsEl.innerHTML = `
      <div class="form-group"><label>Họ và tên *</label><input id="e_name" required value="${escapeHtml(item.name || '')}" /></div>
      <div class="form-group"><label>Đơn vị *</label><input id="e_unit" value="${escapeHtml(item.unit || currentUser.unit)}" readonly /></div>
      <div class="form-group"><label>Số tài khoản của cá nhân đoàn viên, tên ngân hàng *</label><input id="e_bank" required value="${escapeHtml(item.bank || '')}" /></div>
      <div class="form-group">
        <label>Tiêu chí 1</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="e_c1" ${isCriteriaChecked(item.criteria1) ? 'checked' : ''} /> Có áp dụng Tiêu chí 1
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí 2</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="e_c2" ${isCriteriaChecked(item.criteria2) ? 'checked' : ''} /> Có áp dụng Tiêu chí 2
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí 3</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="e_c3" ${isCriteriaChecked(item.criteria3) ? 'checked' : ''} /> Có áp dụng Tiêu chí 3
        </label>
      </div>
      <div class="form-group">
        <label>Tiêu chí đặc biệt khó khăn</label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal; cursor:pointer; padding-top:6px;">
          <input type="checkbox" id="e_special" ${isCriteriaChecked(item.specialCriteria) ? 'checked' : ''} /> Có áp dụng Tiêu chí đặc biệt khó khăn
        </label>
      </div>
      <div class="form-group"><label>Hoàn cảnh gia đình *</label><input id="e_note" required value="${escapeHtml(item.note || '')}" /></div>
    `;
  } else {
    if (titleEl) titleEl.innerText = 'Sửa hồ sơ: Chuyến tàu, xe Công đoàn';
    fieldsEl.innerHTML = `
      <div class="form-group"><label>Họ và tên *</label><input id="e_name" required value="${escapeHtml(item.name || '')}" /></div>
      <div class="form-group"><label>Ngày sinh *</label><input id="e_dob" type="date" required value="${escapeHtml(item.dob || '')}" /></div>
      <div class="form-group"><label>Số CCCD *</label><input id="e_cccd" required value="${escapeHtml(item.cccd || '')}" /></div>
      <div class="form-group"><label>Số điện thoại *</label><input id="e_phone" required value="${escapeHtml(item.phone || '')}" /></div>
      <div class="form-group"><label>Người thân đi cùng</label><input id="e_relative" value="${escapeHtml(item.relative || '')}" /></div>
      <div class="form-group"><label>Hành trình / Điểm đến *</label><input id="e_route" required value="${escapeHtml(item.route || '')}" /></div>
      <div class="form-group"><label>Điểm đón trung chuyển</label><input id="e_pickup" value="${escapeHtml(item.pickup || '')}" /></div>
      <div class="form-group"><label>Thời gian khởi hành</label><input id="e_time" type="datetime-local" value="${escapeHtml(item.time || '')}" /></div>
    `;
  }

  modalEl.style.display = 'flex';
}

function closeEditModal() {
  editingRecordId = null;
  const modalEl = document.getElementById('editModal');
  if (modalEl) modalEl.style.display = 'none';
}

async function submitEditRecord(e) {
  e.preventDefault();
  if (!currentUser || !editingRecordId) return;

  const msgEl = document.getElementById('editMsg');
  const existing = (db[currentTab] || []).find(r => String(r.id) === String(editingRecordId)) || {};
  const parent = getActiveParentInfo();

  const updated = currentTab === 'gift'
    ? {
        name: document.getElementById('e_name').value.trim(),
        unit: document.getElementById('e_unit') ? document.getElementById('e_unit').value.trim() : currentUser.unit,
        bank: document.getElementById('e_bank').value.trim(),
        criteria1: Boolean(document.getElementById('e_c1') && document.getElementById('e_c1').checked),
        criteria2: Boolean(document.getElementById('e_c2') && document.getElementById('e_c2').checked),
        criteria3: Boolean(document.getElementById('e_c3') && document.getElementById('e_c3').checked),
        specialCriteria: Boolean(document.getElementById('e_special') && document.getElementById('e_special').checked),
        note: document.getElementById('e_note').value.trim(),
        createdBy: existing.createdBy || currentUser.username,
        parentId: (parent && parent.username) || existing.parentId || '',
        parentName: (parent && parent.fullName) || existing.parentName || ''
      }
    : {
        name: document.getElementById('e_name').value.trim(),
        dob: document.getElementById('e_dob').value,
        cccd: document.getElementById('e_cccd').value.trim(),
        unit: existing.unit || currentUser.unit,
        createdBy: existing.createdBy || currentUser.username,
        parentId: (parent && parent.username) || existing.parentId || '',
        parentName: (parent && parent.fullName) || existing.parentName || '',
        phone: document.getElementById('e_phone').value.trim(),
        relative: document.getElementById('e_relative').value.trim(),
        route: document.getElementById('e_route').value.trim(),
        pickup: document.getElementById('e_pickup').value.trim(),
        time: document.getElementById('e_time').value
      };

  try {
    await saveUpdatedRecordFB(currentTab, editingRecordId, updated);
    if (!firebase || !firebase.database) {
      db[currentTab] = (db[currentTab] || []).map(r =>
        String(r.id) === String(editingRecordId) ? { ...r, ...updated } : r
      );
      renderAll();
    }
    closeEditModal();
  } catch (err) {
    if (msgEl) msgEl.innerText = 'Lỗi cập nhật: ' + err.message;
    else alert('Lỗi cập nhật: ' + err.message);
  }
}

async function handleAddRecord(e) {
  e.preventDefault();
  if (!currentUser) return;

  const parent = ensureParentSelected();
  if (!parent) return;

  if (currentTab === 'gift') {
    const record = {
      name: document.getElementById('f_name').value.trim(),
      unit: document.getElementById('f_unit') ? document.getElementById('f_unit').value.trim() : currentUser.unit,
      bank: document.getElementById('f_bank').value.trim(),
      criteria1: Boolean(document.getElementById('f_c1') && document.getElementById('f_c1').checked),
      criteria2: Boolean(document.getElementById('f_c2') && document.getElementById('f_c2').checked),
      criteria3: Boolean(document.getElementById('f_c3') && document.getElementById('f_c3').checked),
      specialCriteria: Boolean(document.getElementById('f_special') && document.getElementById('f_special').checked),
      note: document.getElementById('f_note').value.trim(),
      createdBy: currentUser.username,
      parentId: parent.username,
      parentName: parent.fullName
    };
    try {
      await addRecordFB('gift', record);
      e.target.reset();
      if (document.getElementById('f_unit')) {
        document.getElementById('f_unit').value = currentUser.unit;
      }
    } catch (err) {
      alert('Lỗi lưu dữ liệu: ' + err.message);
    }
    return;
  }

  const record = {
    name: document.getElementById('f_name').value.trim(),
    dob: document.getElementById('f_dob').value,
    cccd: document.getElementById('f_cccd').value.trim(),
    unit: currentUser.unit,
    createdBy: currentUser.username,
    parentId: parent.username,
    parentName: parent.fullName,
    phone: document.getElementById('f_phone').value.trim(),
    relative: document.getElementById('f_relative').value.trim(),
    route: document.getElementById('f_route').value.trim(),
    pickup: document.getElementById('f_pickup').value.trim(),
    time: document.getElementById('f_time').value
  };

  try {
    await addRecordFB('trip', record);
    e.target.reset();
  } catch (err) {
    alert('Lỗi lưu dữ liệu: ' + err.message);
  }
}

async function deleteRecord(id) {
  if (!confirm('Xóa hồ sơ này khỏi hệ thống?')) return;
  try {
    await deleteRecordFB(currentTab, id);
  } catch (err) {
    alert('Lỗi xóa dữ liệu: ' + err.message);
  }
}

function getUnitRows() {
  if (!currentUser) return [];
  const searchEl = document.getElementById('searchInput');
  const q = (searchEl ? searchEl.value : '').toLowerCase().trim();
  return (db[currentTab] || []).filter(r =>
    r.unit === currentUser.unit &&
    (!q || `${r.name || ''} ${r.unit || ''} ${r.bank || ''} ${r.note || ''} ${r.cccd || ''}`.toLowerCase().includes(q))
  );
}

function renderTable() {
  const head = document.getElementById('tableHead');
  const body = document.getElementById('tableBody');
  const rows = getUnitRows();

  if (currentTab === 'gift') {
    const giftDupCounts = getGiftDuplicateCounts();
    head.innerHTML = `
      <tr>
        <th>Stt</th>
        <th>Họ và tên</th>
        <th>Đơn vị</th>
        <th>Số tài khoản của cá nhân đoàn viên, tên ngân hàng</th>
        <th>Tiêu chí 1</th>
        <th>Tiêu chí 2</th>
        <th>Tiêu chí 3</th>
        <th>Tiêu chí đặc biệt khó khăn</th>
        <th>Hoàn cảnh gia đình</th>
        <th>Trạng thái</th>
        <th>Thao tác</th>
      </tr>
    `;
    body.innerHTML = rows.map((r, i) => {
      const isDup = giftDupCounts[getGiftDupKey(r)] > 1;
      return `<tr class="${isDup ? 'dup-row' : ''}">
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.unit || currentUser.unit)}</td>
        <td>${escapeHtml(r.bank || '-')}</td>
        <td>${escapeHtml(formatCriteriaDisplay(r.criteria1))}</td>
        <td>${escapeHtml(formatCriteriaDisplay(r.criteria2))}</td>
        <td>${escapeHtml(formatCriteriaDisplay(r.criteria3))}</td>
        <td>${escapeHtml(formatCriteriaDisplay(r.specialCriteria))}</td>
        <td>${escapeHtml(r.note || '-')}</td>
        <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        <td style="white-space:nowrap; display:flex; gap:6px;">
          <button type="button" class="btn-outline" onclick="openEditRecord('${r.id}')">Sửa</button>
          <button type="button" class="btn-danger" onclick="deleteRecord('${r.id}')">Xóa</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="11" style="text-align:center;color:#64748b;">Chưa có dữ liệu</td></tr>';
  } else {
    const dupCounts = getDuplicateCounts(db);
    head.innerHTML = `<tr><th>STT</th><th>Họ và tên</th><th>Ngày sinh</th><th>CCCD</th><th>SĐT</th><th>Người thân</th><th>Hành trình</th><th>Điểm đón</th><th>Trạng thái</th><th>Thao tác</th></tr>`;
    body.innerHTML = rows.map((r, i) => {
      const isDup = dupCounts[dupKey(r)] > 1;
      return `<tr class="${isDup ? 'dup-row' : ''}">
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.dob || '-')}</td>
        <td>${escapeHtml(r.cccd || '-')}</td>
        <td>${escapeHtml(r.phone || '-')}</td>
        <td>${escapeHtml(r.relative || '-')}</td>
        <td>${escapeHtml(r.route || '-')}</td>
        <td>${escapeHtml(r.pickup || '-')}</td>
        <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        <td style="white-space:nowrap; display:flex; gap:6px;">
          <button type="button" class="btn-outline" onclick="openEditRecord('${r.id}')">Sửa</button>
          <button type="button" class="btn-danger" onclick="deleteRecord('${r.id}')">Xóa</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="10" style="text-align:center;color:#64748b;">Chưa có dữ liệu</td></tr>';
  }
}

function renderAll() {
  if (!currentUser) return;
  const dupCounts = getDuplicateCounts(db);
  const giftDupCounts = getGiftDuplicateCounts();
  const unitGift = (db.gift || []).filter(r => r.unit === currentUser.unit);
  const unitTrip = (db.trip || []).filter(r => r.unit === currentUser.unit);
  const giftDup = unitGift.filter(r => giftDupCounts[getGiftDupKey(r)] > 1).length;
  const tripDup = unitTrip.filter(r => dupCounts[dupKey(r)] > 1).length;

  document.getElementById('statGift').innerText = unitGift.length;
  document.getElementById('statTrip').innerText = unitTrip.length;
  document.getElementById('statDup').innerText = giftDup + tripDup;
  renderTable();
}

function downloadTemplate() {
  const sample = currentTab === 'gift'
    ? [{
        'Stt': 1,
        'Họ và tên': 'Lê Văn Mẫu',
        'Đơn vị': currentUser ? currentUser.unit : '',
        'Số tài khoản của cá nhân đoàn viên, tên ngân hàng': '1122334455 - VCB',
        'Tiêu chí 1': '',
        'Tiêu chí 2': 'x',
        'Tiêu chí 3': '',
        'Tiêu chí đặc biệt khó khăn': '',
        'Hoàn cảnh gia đình': ''
      }]
    : [{ 'Họ và tên': 'Lê Văn Mẫu', 'Ngày sinh': '1992-08-15', 'Số CCCD': '048092009999', 'SĐT': '0905999888', 'Người thân': '1 con', 'Hành trình': 'Huế - Quảng Trị', 'Điểm đón': 'Bến xe phía Bắc Huế', 'Thời gian': '2027-02-03 07:00' }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sample), 'MauNhap');
  XLSX.writeFile(wb, currentTab === 'gift' ? 'Mau_Qua_Tet_Hue.xlsx' : 'Mau_Tau_Xe_Tet_Hue.xlsx');
}

function handleImportExcel(e) {
  const file = e.target.files[0];
  if (!file || !currentUser) return;

  const parent = ensureParentSelected();
  if (!parent) {
    e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = async evt => {
    try {
      const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const batch = [];

      rows.forEach(r => {
        const name = String(r['Họ và tên'] || '').trim();
        if (!name) return;

        if (currentTab === 'gift') {
          batch.push({
            name,
            unit: String(r['Đơn vị'] || currentUser.unit).trim(),
            bank: String(r['Số tài khoản của cá nhân đoàn viên, tên ngân hàng'] || '').trim(),
            criteria1: isCriteriaChecked(r['Tiêu chí 1']),
            criteria2: isCriteriaChecked(r['Tiêu chí 2']),
            criteria3: isCriteriaChecked(r['Tiêu chí 3']),
            specialCriteria: isCriteriaChecked(r['Tiêu chí đặc biệt khó khăn']),
            note: String(r['Hoàn cảnh gia đình'] || '').trim(),
            createdBy: currentUser.username,
            parentId: parent.username,
            parentName: parent.fullName
          });
        } else {
          const cccd = String(r['Số CCCD'] || '').trim();
          if (!cccd) return;
          batch.push({
            name,
            dob: String(r['Ngày sinh'] || '').trim(),
            cccd,
            unit: currentUser.unit,
            createdBy: currentUser.username,
            parentId: parent.username,
            parentName: parent.fullName,
            phone: String(r['SĐT'] || '').trim(),
            relative: String(r['Người thân'] || '').trim(),
            route: String(r['Hành trình'] || '').trim(),
            pickup: String(r['Điểm đón'] || '').trim(),
            time: String(r['Thời gian'] || '').trim()
          });
        }
      });

      if (batch.length > 0) {
        await bulkAddRecordsFB(currentTab, batch);
        alert(`Đã cập nhật ${batch.length} hồ sơ từ ${file.name}!`);
      } else {
        alert('Không tìm thấy dòng hợp lệ trong file Excel.');
      }
    } catch (err) {
      alert('Lỗi đọc hoặc tải file Excel: ' + err.message);
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsArrayBuffer(file);
}

function exportExcel() {
  const rows = getUnitRows();
  const exportData = currentTab === 'gift'
    ? rows.map((r, idx) => ({
        'Stt': idx + 1,
        'Họ và tên': r.name || '',
        'Đơn vị': r.unit || currentUser.unit,
        'Số tài khoản của cá nhân đoàn viên, tên ngân hàng': r.bank || '',
        'Tiêu chí 1': isCriteriaChecked(r.criteria1) ? 'x' : '',
        'Tiêu chí 2': isCriteriaChecked(r.criteria2) ? 'x' : '',
        'Tiêu chí 3': isCriteriaChecked(r.criteria3) ? 'x' : '',
        'Tiêu chí đặc biệt khó khăn': isCriteriaChecked(r.specialCriteria) ? 'x' : '',
        'Hoàn cảnh gia đình': r.note || ''
      }))
    : rows;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(exportData), 'DanhSach');
  const safeName = `${toAsciiSlug(currentUser.username) || 'DonVi'}_${currentTab}.xlsx`;
  XLSX.writeFile(wb, safeName);
}

function openReportModal() {
  if (!currentUser) return;
  const rows = getUnitRows();
  const giftDupCounts = getGiftDuplicateCounts();
  const tripDupCounts = getDuplicateCounts(db);
  const dupCount = currentTab === 'gift'
    ? rows.filter(r => giftDupCounts[getGiftDupKey(r)] > 1).length
    : rows.filter(r => tripDupCounts[dupKey(r)] > 1).length;
  const progName = currentTab === 'gift' ? 'Tặng quà đoàn viên khó khăn' : 'Chuyến tàu, xe Công đoàn Xuân 2027';

  document.getElementById('reportUnitName').innerText = `Đơn vị: ${currentUser.unit}`;
  document.getElementById('reportDate').innerText = `Ngày lập tờ trình: ${new Date().toLocaleDateString('vi-VN')}`;
  document.getElementById('reportBody').innerHTML = `
    <p>Kính gửi: <strong>Ban Thường vụ Liên đoàn Lao động thành phố Huế</strong></p>
    <p>Đơn vị đã hoàn tất rà soát và kê khai danh sách chương trình <strong>${escapeHtml(progName)}</strong>:</p>
    <ul>
      <li>Tổng số đoàn viên đăng ký: <strong>${rows.length} trường hợp</strong></li>
      <li>Số trường hợp cảnh báo trùng lặp: <strong style="color:${dupCount > 0 ? '#dc2626' : '#059669'}">${dupCount} trường hợp</strong></li>
    </ul>
  `;
  document.getElementById('reportModal').classList.add('open');
}

function closeReportModal() {
  document.getElementById('reportModal').classList.remove('open');
}

function openChangePasswordModal() {
  document.getElementById('oldPwdInput').value = '';
  document.getElementById('newPwdInput').value = '';
  document.getElementById('confirmPwdInput').value = '';
  document.getElementById('pwdMsg').innerText = '';
  document.getElementById('pwdModal').style.display = 'flex';
}

function closeChangePasswordModal() {
  document.getElementById('pwdModal').style.display = 'none';
}

async function submitChangePassword() {
  const oldPwd = document.getElementById('oldPwdInput').value;
  const newPwd = document.getElementById('newPwdInput').value;
  const confirmPwd = document.getElementById('confirmPwdInput').value;
  const msgEl = document.getElementById('pwdMsg');

  if (newPwd !== confirmPwd) {
    msgEl.style.color = '#dc2626';
    msgEl.innerText = 'Mật khẩu nhập lại không khớp.';
    return;
  }

  const sessionUser = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  if (!sessionUser) return;

  const res = await changeAccountPasswordFB(sessionUser.username, oldPwd, newPwd);
  msgEl.style.color = res.ok ? '#059669' : '#dc2626';
  msgEl.innerText = res.message;

  if (res.ok) {
    setTimeout(() => closeChangePasswordModal(), 800);
  }
}

function initChildParentSelector() {
  const selectEl = document.getElementById('selectParentAccount');
  const labelEl = document.getElementById('currentParentLabel');
  const cardEl = document.getElementById('parentSelectorCard');
  if (!selectEl || !currentUser) return;

  const parents = typeof PARENT_ACCOUNTS !== 'undefined' && Array.isArray(PARENT_ACCOUNTS)
    ? PARENT_ACCOUNTS
    : [];

  selectEl.innerHTML = '<option value="">-- Chọn tài khoản Cơ sở (Bắt buộc) --</option>';
  parents.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.username;
    opt.textContent = p.fullName;
    selectEl.appendChild(opt);
  });

  function syncUI() {
    const linked = typeof getChildSelectedParent === 'function'
      ? getChildSelectedParent(currentUser.username)
      : null;
    selectEl.value = linked ? linked.username : '';
    if (labelEl) {
      labelEl.innerText = linked ? linked.fullName : 'Chưa chọn';
      labelEl.style.color = linked ? '#0f766e' : '#dc2626';
    }
    if (cardEl) {
      cardEl.style.borderLeftColor = linked ? '#059669' : '#dc2626';
    }
  }

  if (typeof subscribeParentAssignments === 'function') {
    subscribeParentAssignments(syncUI);
  }
  syncUI();
}

async function handleSelectParentAccount(parentUsername) {
  const statusEl = document.getElementById('parentSaveStatus');
  const labelEl = document.getElementById('currentParentLabel');
  const cardEl = document.getElementById('parentSelectorCard');
  if (!currentUser) return;

  if (!parentUsername) {
    if (statusEl) {
      statusEl.style.color = '#dc2626';
      statusEl.innerText = 'Bắt buộc phải chọn!';
    }
    if (labelEl) {
      labelEl.innerText = 'Chưa chọn';
      labelEl.style.color = '#dc2626';
    }
    if (cardEl) cardEl.style.borderLeftColor = '#dc2626';
    return;
  }

  try {
    const res = await setChildParentFB(currentUser.username, parentUsername);
    if (statusEl) {
      statusEl.style.color = res.ok ? '#059669' : '#dc2626';
      statusEl.innerText = res.ok ? 'Đã lưu' : res.message;
    }
    if (res.ok && res.parent) {
      if (labelEl) {
        labelEl.innerText = res.parent.fullName;
        labelEl.style.color = '#0f766e';
      }
      if (cardEl) cardEl.style.borderLeftColor = '#059669';
    }
  } catch (err) {
    if (statusEl) {
      statusEl.style.color = '#dc2626';
      statusEl.innerText = 'Lỗi lưu: ' + err.message;
    }
  }
}

(function initPage() {
  currentUser = requireAuth('cdcs');
  if (!currentUser) return;
  document.getElementById('unitHeading').innerText = currentUser.unit;
  document.getElementById('userBadge').innerText = `${currentUser.username} • ${currentUser.fullName}`;
  renderForm();
  initChildParentSelector();
  subscribeDB(nextDB => {
    db = nextDB;
    renderAll();
  });
})();
