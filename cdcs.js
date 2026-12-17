let currentUser = null;
let db = { gift: [], trip: [] };
let currentTab = 'gift';

function switchTab(tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderForm();
  renderAll();
}

function renderForm() {
  const title = document.getElementById('formTitle');
  const container = document.getElementById('formFields');
  if (currentTab === 'gift') {
    title.innerText = 'Kê khai danh sách: Quà đoàn viên khó khăn';
    container.innerHTML = `
      <div class="form-group"><label>Họ và tên *</label><input id="f_name" required placeholder="Nguyễn Văn A" /></div>
      <div class="form-group"><label>Ngày sinh *</label><input id="f_dob" type="date" required /></div>
      <div class="form-group"><label>Số CCCD *</label><input id="f_cccd" required placeholder="12 số" /></div>
      <div class="form-group"><label>Hoàn cảnh khó khăn</label><input id="f_note" placeholder="Bệnh hiểm nghèo, thu nhập thấp..." /></div>
      <div class="form-group"><label>Số tài khoản ngân hàng</label><input id="f_bank" placeholder="STK - Tên ngân hàng" /></div>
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

async function handleAddRecord(e) {
  e.preventDefault();
  if (!currentUser) return;
  const base = {
    name: document.getElementById('f_name').value.trim(),
    dob: document.getElementById('f_dob').value,
    cccd: document.getElementById('f_cccd').value.trim(),
    unit: currentUser.unit,
    createdBy: currentUser.username
  };
  const record = currentTab === 'gift'
    ? {
        ...base,
        note: document.getElementById('f_note').value.trim(),
        bank: document.getElementById('f_bank').value.trim()
      }
    : {
        ...base,
        phone: document.getElementById('f_phone').value.trim(),
        relative: document.getElementById('f_relative').value.trim(),
        route: document.getElementById('f_route').value.trim(),
        pickup: document.getElementById('f_pickup').value.trim(),
        time: document.getElementById('f_time').value
      };

  try {
    await addRecordFB(currentTab, record);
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
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  return db[currentTab].filter(r =>
    r.unit === currentUser.unit &&
    (!q || `${r.name} ${r.cccd}`.toLowerCase().includes(q))
  );
}

function renderTable() {
  const head = document.getElementById('tableHead');
  const body = document.getElementById('tableBody');
  const rows = getUnitRows();
  const dupCounts = getDuplicateCounts(db);

  if (currentTab === 'gift') {
    head.innerHTML = `<tr><th>STT</th><th>Họ và tên</th><th>Ngày sinh</th><th>CCCD</th><th>Hoàn cảnh</th><th>STK Ngân hàng</th><th>Trạng thái</th><th></th></tr>`;
    body.innerHTML = rows.map((r, i) => {
      const isDup = dupCounts[dupKey(r)] > 1;
      return `<tr class="${isDup ? 'dup-row' : ''}">
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.dob)}</td>
        <td>${escapeHtml(r.cccd)}</td>
        <td>${escapeHtml(r.note || '-')}</td>
        <td>${escapeHtml(r.bank || '-')}</td>
        <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        <td><button type="button" class="btn-danger" onclick="deleteRecord('${r.id}')">Xóa</button></td>
      </tr>`;
    }).join('') || '<tr><td colspan="8" style="text-align:center;color:#64748b;">Chưa có dữ liệu</td></tr>';
  } else {
    head.innerHTML = `<tr><th>STT</th><th>Họ và tên</th><th>Ngày sinh</th><th>CCCD</th><th>SĐT</th><th>Người thân</th><th>Hành trình</th><th>Điểm đón</th><th>Trạng thái</th><th></th></tr>`;
    body.innerHTML = rows.map((r, i) => {
      const isDup = dupCounts[dupKey(r)] > 1;
      return `<tr class="${isDup ? 'dup-row' : ''}">
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.dob)}</td>
        <td>${escapeHtml(r.cccd)}</td>
        <td>${escapeHtml(r.phone || '-')}</td>
        <td>${escapeHtml(r.relative || '-')}</td>
        <td>${escapeHtml(r.route || '-')}</td>
        <td>${escapeHtml(r.pickup || '-')}</td>
        <td>${isDup ? '<span class="badge badge-dup">⚠ Trùng lặp</span>' : '<span class="badge badge-ok">Hợp lệ</span>'}</td>
        <td><button type="button" class="btn-danger" onclick="deleteRecord('${r.id}')">Xóa</button></td>
      </tr>`;
    }).join('') || '<tr><td colspan="10" style="text-align:center;color:#64748b;">Chưa có dữ liệu</td></tr>';
  }
}

function renderAll() {
  if (!currentUser) return;
  const dupCounts = getDuplicateCounts(db);
  const unitGift = db.gift.filter(r => r.unit === currentUser.unit);
  const unitTrip = db.trip.filter(r => r.unit === currentUser.unit);
  const unitDup = [...unitGift, ...unitTrip].filter(r => dupCounts[dupKey(r)] > 1).length;

  document.getElementById('statGift').innerText = unitGift.length;
  document.getElementById('statTrip').innerText = unitTrip.length;
  document.getElementById('statDup').innerText = unitDup;
  renderTable();
}

function downloadTemplate() {
  const sample = currentTab === 'gift'
    ? [{ 'Họ và tên': 'Lê Văn Mẫu', 'Ngày sinh': '1992-08-15', 'Số CCCD': '048092009999', 'Hoàn cảnh': 'Khó khăn', 'STK Ngân hàng': '1122334455 - VCB' }]
    : [{ 'Họ và tên': 'Lê Văn Mẫu', 'Ngày sinh': '1992-08-15', 'Số CCCD': '048092009999', 'SĐT': '0905999888', 'Người thân': '1 con', 'Hành trình': 'Huế - Quảng Trị', 'Điểm đón': 'Bến xe phía Bắc Huế', 'Thời gian': '2027-02-03 07:00' }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sample), 'MauNhap');
  XLSX.writeFile(wb, currentTab === 'gift' ? 'Mau_Qua_Tet_Hue.xlsx' : 'Mau_Tau_Xe_Tet_Hue.xlsx');
}

function handleImportExcel(e) {
  const file = e.target.files[0];
  if (!file || !currentUser) return;
  const reader = new FileReader();
  reader.onload = async evt => {
    try {
      const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const batch = [];

      rows.forEach(r => {
        const base = {
          name: String(r['Họ và tên'] || '').trim(),
          dob: String(r['Ngày sinh'] || '').trim(),
          cccd: String(r['Số CCCD'] || '').trim(),
          unit: currentUser.unit,
          createdBy: currentUser.username
        };
        if (!base.name || !base.cccd) return;
        if (currentTab === 'gift') {
          batch.push({ ...base, note: r['Hoàn cảnh'] || '', bank: r['STK Ngân hàng'] || '' });
        } else {
          batch.push({
            ...base,
            phone: r['SĐT'] || '',
            relative: r['Người thân'] || '',
            route: r['Hành trình'] || '',
            pickup: r['Điểm đón'] || '',
            time: r['Thời gian'] || ''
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
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(getUnitRows()), 'DanhSach');
  const safeName = `${toAsciiSlug(currentUser.username) || 'DonVi'}_${currentTab}.xlsx`;
  XLSX.writeFile(wb, safeName);
}

function openReportModal() {
  if (!currentUser) return;
  const rows = getUnitRows();
  const dupCounts = getDuplicateCounts(db);
  const dupCount = rows.filter(r => dupCounts[dupKey(r)] > 1).length;
  const progName = currentTab === 'gift' ? 'Tặng quà đoàn viên khó khăn' : 'Chuyến tàu, xe Công đoàn Xuân 2027';

  document.getElementById('reportUnitName').innerText = `Đơn vị: ${currentUser.unit}`;
  document.getElementById('reportDate').innerText = `Ngày lập tờ trình: ${new Date().toLocaleDateString('vi-VN')}`;
  document.getElementById('reportBody').innerHTML = `
    <p>Kính gửi: <strong>Ban Thường vụ Liên đoàn Lao động thành phố Huế</strong></p>
    <p>Đơn vị đã hoàn tất rà soát và kê khai danh sách chương trình <strong>${escapeHtml(progName)}</strong>:</p>
    <ul>
      <li>Tổng số đoàn viên đăng ký: <strong>${rows.length} trường hợp</strong></li>
      <li>Số trường hợp cảnh báo trùng lặp (CCCD + Ngày sinh): <strong style="color:${dupCount > 0 ? '#dc2626' : '#059669'}">${dupCount} trường hợp</strong></li>
    </ul>
  `;
  document.getElementById('reportModal').classList.add('open');
}

function closeReportModal() {
  document.getElementById('reportModal').classList.remove('open');
}

function initChildParentSelector() {
  const selectEl = document.getElementById('selectParentAccount');
  const labelEl = document.getElementById('currentParentLabel');
  if (!selectEl || !currentUser) return;

  const parents = typeof PARENT_ACCOUNTS !== 'undefined' && Array.isArray(PARENT_ACCOUNTS)
    ? PARENT_ACCOUNTS
    : [];

  selectEl.innerHTML = '<option value="">-- Chọn tài khoản Cơ sở --</option>';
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
  if (!currentUser) return;

  if (!parentUsername) {
    if (statusEl) {
      statusEl.style.color = '#64748b';
      statusEl.innerText = 'Chưa chọn tài khoản quản lý';
    }
    if (labelEl) labelEl.innerText = 'Chưa chọn';
    return;
  }

  try {
    const res = await setChildParentFB(currentUser.username, parentUsername);
    if (statusEl) {
      statusEl.style.color = res.ok ? '#059669' : '#dc2626';
      statusEl.innerText = res.ok ? 'Đã lưu' : res.message;
    }
    if (res.ok && labelEl && res.parent) {
      labelEl.innerText = res.parent.fullName;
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
