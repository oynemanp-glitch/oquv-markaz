const guruhlar = {
  101: 'Python-101',
  102: 'React-102',
  103: 'AI-103'
};

const fanlar = [
  { id: 1, nomi: 'Matematika', narx: 500000, oqituvchi: 'Alisher Karimov' },
  { id: 2, nomi: 'Fizika', narx: 450000, oqituvchi: 'Bobur Rahimov' },
  { id: 3, nomi: 'Ingliz tili', narx: 550000, oqituvchi: 'Malika Umarova' },
  { id: 4, nomi: 'Ona tili va adabiyot', narx: 400000, oqituvchi: 'Nodira Saidova' },
  { id: 5, nomi: "O'zbekiston tarixi", narx: 400000, oqituvchi: 'Jasur Tursunov' },
  { id: 6, nomi: 'Biologiya', narx: 450000, oqituvchi: 'Dilnoza Qodirova' },
  { id: 7, nomi: 'Kimyo', narx: 450000, oqituvchi: 'Rustam Sobirov' }
];

const defaultTalabalar = [
  { id: 1, ism: 'Mashxura', familiya: 'Qobiljonova', sana: '2006-07-14', guruh_id: 101, telefon: '+998901234567', email: 'mashxura.q@mail.uz', fanIds: [1, 3], ball: 95, tolagan: 1200000, davomat: 'Keldi' },
  { id: 2, ism: 'Mahliyo', familiya: 'Qobiljonova', sana: '2004-07-26', guruh_id: 101, telefon: '+998912345678', email: 'mahliyo.q@mail.uz', fanIds: [4], ball: 88, tolagan: 1200000, davomat: 'Keldi' },
  { id: 3, ism: 'Ziyoda', familiya: 'Qobiljonova', sana: '2006-11-29', guruh_id: 102, telefon: '+998933456789', email: 'ziyoda.q@mail.uz', fanIds: [1, 2], ball: 92, tolagan: 1500000, davomat: 'Keldi' },
  { id: 4, ism: 'Shoruxbek', familiya: 'Qobiljonov', sana: '2005-03-18', guruh_id: 102, telefon: '+998944567890', email: 'shoruxbek.q@mail.uz', fanIds: [5], ball: 76, tolagan: 250000, davomat: 'Kelmadi' },
  { id: 5, ism: 'Abdulajon', familiya: 'Qobiljonov', sana: '2005-09-10', guruh_id: 103, telefon: '+998955678901', email: 'abdulajon.q@mail.uz', fanIds: [6, 7], ball: 98, tolagan: 1800000, davomat: 'Keldi' },
  { id: 6, ism: 'Sarvinoz', familiya: 'Karimova', sana: '2006-02-20', guruh_id: 103, telefon: '+998976789012', email: 'sarvinoz.k@mail.uz', fanIds: [3, 4], ball: 85, tolagan: 600000, davomat: 'Sababli' },
  { id: 7, ism: 'Abdusalom', familiya: 'Tursunov', sana: '2005-04-03', guruh_id: 101, telefon: '+998997890123', email: 'abdusalom.t@mail.uz', fanIds: [1, 2, 3], ball: 91, tolagan: 1500000, davomat: 'Keldi' }
];

let talabalar = JSON.parse(localStorage.getItem('eduflow_v2_students')) || defaultTalabalar;
let subChartInstance = null;
let finChartInstance = null;

function saveToStorage() {
  localStorage.setItem('eduflow_v2_students', JSON.stringify(talabalar));
}

// Login tizimi
function handleLogin(e) {
  e.preventDefault();
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value.trim();
  if (u === 'admin' && p === '1234') {
    sessionStorage.setItem('eduflow_auth', '1');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    renderAll();
  } else {
    alert("Login yoki parol xato! (admin / 1234)");
  }
}

function logout() {
  sessionStorage.removeItem('eduflow_auth');
  location.reload();
}

function formatMoney(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

function calcStudent(t) {
  const subs = t.fanIds.map(id => fanlar.find(f => f.id === id));
  const jamiKerak = subs.reduce((sum, f) => sum + f.narx, 0);
  const qarz = jamiKerak - t.tolagan;
  const holat = qarz <= 0 ? 'Tolangan' : 'Qarzdor';
  return { subs, jamiKerak, qarz, holat };
}

function renderAll() {
  const tbody = document.getElementById('students-tbody');
  const search = document.getElementById('searchInput').value.toLowerCase();
  const filter = document.getElementById('statusFilter').value;
  tbody.innerHTML = '';

  let totalRev = 0, totalDebt = 0, totalScore = 0;

  talabalar.forEach(t => {
    const { subs, jamiKerak, qarz, holat } = calcStudent(t);
    totalRev += t.tolagan;
    if (qarz > 0) totalDebt += qarz;
    totalScore += t.ball;

    const subNames = subs.map(s => s.nomi).join(', ');
    const matchSearch = (t.ism + ' ' + t.familiya + ' ' + t.telefon + ' ' + subNames).toLowerCase().includes(search);
    const matchFilter = filter === 'all' || holat === filter;

    if (matchSearch && matchFilter) {
      const initials = (t.ism[0] + t.familiya[0]).toUpperCase();
      const statusHtml = holat === 'Tolangan'
        ? `<span class="status-pill status-paid">To'langan</span>`
        : `<span class="status-pill status-debt">Qarz: ${formatMoney(qarz)}</span>`;

      tbody.innerHTML += `
        <tr>
          <td>
            <div class="student-cell">
              <div class="avatar">${initials}</div>
              <div>
                <strong>${t.ism} ${t.familiya}</strong>
                <div style="font-size:12px; color:var(--text-muted)">${t.email || '—'}</div>
              </div>
            </div>
          </td>
          <td><div>${t.telefon}</div><small style="color:var(--text-muted)">${t.sana}</small></td>
          <td><span class="badge-group">${guruhlar[t.guruh_id]}</span></td>
          <td style="max-width:200px; font-size:13px;">${subNames}</td>
          <td><strong>${t.ball}</strong></td>
          <td>${formatMoney(jamiKerak)}</td>
          <td style="color:var(--success); font-weight:700;">${formatMoney(t.tolagan)}</td>
          <td>${statusHtml}</td>
          <td>
            <div class="action-btns">
              <button class="mini-btn" onclick="addQuickPayment(${t.id})" title="To'lov qo'shish">+ To'lov</button>
              <button class="mini-btn receipt" onclick="openReceipt(${t.id})" title="Chek chiqarish"><i class="fa-solid fa-receipt"></i></button>
            </div>
          </td>
        </tr>
      `;
    }
  });

  document.getElementById('stat-students').innerText = talabalar.length + " nafar";
  document.getElementById('stat-revenue').innerText = formatMoney(totalRev);
  document.getElementById('stat-debt').innerText = formatMoney(totalDebt);
  document.getElementById('stat-avg-score').innerText = (totalScore / talabalar.length).toFixed(1) + " ball";

  renderCharts(totalRev, totalDebt);
  renderAttendance();
  renderSubjects();
  renderSQL();
}

// Grafiklar (Chart.js)
function renderCharts(totalRev, totalDebt) {
  const ctx1 = document.getElementById('subjectsChart');
  const ctx2 = document.getElementById('financeChart');
  if (!ctx1 || !ctx2) return;

  const counts = fanlar.map(f => talabalar.filter(t => t.fanIds.includes(f.id)).length);

  if (subChartInstance) subChartInstance.destroy();
  subChartInstance = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: fanlar.map(f => f.nomi),
      datasets: [{
        label: "O'quvchilar soni",
        data: counts,
        backgroundColor: '#4318ff',
        borderRadius: 8
      }]
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });

  if (finChartInstance) finChartInstance.destroy();
  finChartInstance = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ["To'langan summa", "Qolgan qarzdorlik"],
      datasets: [{
        data: [totalRev, totalDebt],
        backgroundColor: ['#05cd99', '#ee5d50'],
        borderWidth: 0
      }]
    }
  });
}

// Elektron Davomat
function renderAttendance() {
  const tbody = document.getElementById('attendance-tbody');
  tbody.innerHTML = talabalar.map(t => {
    const subs = t.fanIds.map(id => fanlar.find(f => f.id === id).nomi).join(', ');
    return `
      <tr>
        <td>#${t.id}</td>
        <td><strong>${t.ism} ${t.familiya}</strong></td>
        <td><span class="badge-group">${guruhlar[t.guruh_id]}</span></td>
        <td style="font-size:13px;">${subs}</td>
        <td>
          <select class="att-select" onchange="changeAtt(${t.id}, this.value)">
            <option value="Keldi" ${t.davomat === 'Keldi' ? 'selected' : ''}>✅ Keldi</option>
            <option value="Kelmadi" ${t.davomat === 'Kelmadi' ? 'selected' : ''}>❌ Kelmadi</option>
            <option value="Sababli" ${t.davomat === 'Sababli' ? 'selected' : ''}>⚠️ Sababli</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');
}

function changeAtt(id, val) {
  const st = talabalar.find(t => t.id === id);
  st.davomat = val;
}

function saveAttendance() {
  saveToStorage();
  renderSQL();
  alert("Bugungi davomat muvaffaqiyatli saqlandi!");
}

// 7 ta Fanlar va O'qituvchi maoshi (50% ulush)
function renderSubjects() {
  const grid = document.getElementById('subjects-grid');
  grid.innerHTML = fanlar.map(f => {
    const count = talabalar.filter(t => t.fanIds.includes(f.id)).length;
    const totalFanRev = count * f.narx;
    const teacherSalary = totalFanRev * 0.5;
    return `
      <div class="subject-card">
        <span class="badge-group">${count} nafar o'quvchi</span>
        <h4>${f.nomi}</h4>
        <p><i class="fa-solid fa-chalkboard-user"></i> ${f.oqituvchi}</p>
        <div class="salary-box">
          <div class="salary-row"><span>Kurs narxi:</span><strong>${formatMoney(f.narx)}</strong></div>
          <div class="salary-row"><span>Umumiy tushum:</span><strong>${formatMoney(totalFanRev)}</strong></div>
          <div class="salary-row" style="color:var(--success)"><span>O'qituvchi maoshi (50%):</span><strong>${formatMoney(teacherSalary)}</strong></div>
        </div>
      </div>
    `;
  }).join('');
}

// SQLite Kod Generator
function renderSQL() {
  let sql = `-- 1. TALABALAR JADVALI
INSERT INTO Talabalar (id, ism, familiya, tugilgan_sana, guruh_id, telefon, email)
VALUES
`;
  sql += talabalar.map(t => `  (${t.id}, '${t.ism}', '${t.familiya}', '${t.sana}', ${t.guruh_id}, '${t.telefon}', '${t.email}')`).join(',\n') + ';\n\n';

  sql += `-- 2. DAVOMAT JADVALI (2026-12-09)
CREATE TABLE IF NOT EXISTS Davomat (id INT PRIMARY KEY, talaba_id INT, sana DATE, holati VARCHAR(20));
INSERT INTO Davomat (id, talaba_id, sana, holati)
VALUES
`;
  sql += talabalar.map(t => `  (${t.id}, ${t.id}, '2026-12-09', '${t.davomat || 'Keldi'}')`).join(',\n') + ';\n\n';

  sql += `-- 3. TOLOVLAR JADVALI
INSERT INTO Tolovlar (id, talaba_id, summa, holati)
VALUES
`;
  sql += talabalar.map(t => {
    const { holat } = calcStudent(t);
    return `  (${t.id}, ${t.id}, ${t.tolagan}, '${holat}')`;
  }).join(',\n') + ';';

  document.getElementById('sql-output').textContent = sql;
}

function switchSection(sec, btn) {
  document.querySelectorAll('.content-section').forEach(el => el.classList.add('hidden'));
  document.getElementById('sec-' + sec).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function openRegisterModal() {
  const list = document.getElementById('modal-subjects-list');
  list.innerHTML = fanlar.map(f => `
    <label class="sub-check-item">
      <span><input type="checkbox" class="sub-cb" value="${f.id}" data-price="${f.narx}" onchange="updateModalTotal()"> ${f.nomi}</span>
      <span style="color:var(--primary)">${f.narx / 1000}k</span>
    </label>
  `).join('');
  updateModalTotal();
  document.getElementById('registerModal').classList.remove('hidden');
}

function closeRegisterModal() { document.getElementById('registerModal').classList.add('hidden'); }

function updateModalTotal() {
  const checked = Array.from(document.querySelectorAll('.sub-cb:checked'));
  const sum = checked.reduce((acc, el) => acc + Number(el.dataset.price), 0);
  document.getElementById('live-fee-total').innerText = formatMoney(sum);
}

function handleRegister(e) {
  e.preventDefault();
  const checkedIds = Array.from(document.querySelectorAll('.sub-cb:checked')).map(el => Number(el.value));
  if (checkedIds.length === 0) { alert("Kamida bitta fanni belgilang!"); return; }

  talabalar.push({
    id: talabalar.length + 1,
    ism: document.getElementById('regIsm').value.trim(),
    familiya: document.getElementById('regFamiliya').value.trim(),
    sana: document.getElementById('regSana').value,
    telefon: document.getElementById('regTelefon').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    guruh_id: Number(document.getElementById('regGuruh').value),
    ball: Number(document.getElementById('regBall').value),
    fanIds: checkedIds,
    tolagan: Number(document.getElementById('regTolov').value),
    davomat: 'Keldi'
  });

  saveToStorage();
  closeRegisterModal();
  renderAll();
}

function addQuickPayment(id) {
  const amount = prompt("Qo'shimcha to'lov summasini kiriting (so'm):", "200000");
  if (amount && !isNaN(amount)) {
    const st = talabalar.find(t => t.id === id);
    st.tolagan += Number(amount);
    saveToStorage();
    renderAll();
  }
}

// Chek (Kvitansiya) oynasi
function openReceipt(id) {
  const t = talabalar.find(st => st.id === id);
  const { subs, jamiKerak, qarz, holat } = calcStudent(t);
  document.getElementById('receipt-details').innerHTML = `
    <div class="rec-row"><span>Chek raqami:</span><strong>#CHK-2026-${t.id}</strong></div>
    <div class="rec-row"><span>O'quvchi:</span><strong>${t.ism} ${t.familiya}</strong></div>
    <div class="rec-row"><span>Telefon:</span><strong>${t.telefon}</strong></div>
    <div class="rec-row"><span>Guruh:</span><strong>${guruhlar[t.guruh_id]}</strong></div>
    <div class="rec-row"><span>Fanlar:</span><strong>${subs.map(s => s.nomi).join(', ')}</strong></div>
    <div class="rec-row"><span>Oylik hisob:</span><strong>${formatMoney(jamiKerak)}</strong></div>
    <div class="rec-row" style="color:#05cd99"><span>To'langan summa:</span><strong>${formatMoney(t.tolagan)}</strong></div>
    <div class="rec-row" style="color:${qarz > 0 ? '#ee5d50' : '#1b2559'}"><span>Qolgan qarz:</span><strong>${formatMoney(qarz > 0 ? qarz : 0)}</strong></div>
  `;
  document.getElementById('receiptModal').classList.remove('hidden');
}

function closeReceiptModal() { document.getElementById('receiptModal').classList.add('hidden'); }

function copySQL() {
  navigator.clipboard.writeText(document.getElementById('sql-output').textContent);
  alert("SQLite kodi nusxalandi!");
}

// Excel (.xlsx)
function openExcelModal() {
  const tbody = document.getElementById('excel-preview-tbody');
  tbody.innerHTML = talabalar.map(t => {
    const { subs, jamiKerak, qarz } = calcStudent(t);
    return `
      <tr>
        <td>${t.id}</td>
        <td><strong>${t.ism} ${t.familiya}</strong></td>
        <td>${t.telefon}</td>
        <td>${guruhlar[t.guruh_id]}</td>
        <td>${subs.map(s => s.nomi).join(', ')}</td>
        <td>${jamiKerak}</td>
        <td style="color:#05cd99; font-weight:700;">${t.tolagan}</td>
        <td style="color:${qarz > 0 ? '#ee5d50' : '#707eae'}">${qarz > 0 ? qarz : 0}</td>
      </tr>
    `;
  }).join('');
  document.getElementById('excelModal').classList.remove('hidden');
}

function closeExcelModal() { document.getElementById('excelModal').classList.add('hidden'); }

function downloadExcelFile() {
  const sheet1 = talabalar.map(t => {
    const { subs, jamiKerak, qarz, holat } = calcStudent(t);
    return {
      "ID": t.id,
      "Ism": t.ism,
      "Familiya": t.familiya,
      "Tug'ilgan sana": t.sana,
      "Telefon": t.telefon,
      "Email": t.email,
      "Guruh": guruhlar[t.guruh_id],
      "Fanlari": subs.map(s => s.nomi).join(', '),
      "Imtihon Bali": t.ball,
      "Oylik To'lov": jamiKerak,
      "To'lagan": t.tolagan,
      "Qarz": qarz > 0 ? qarz : 0,
      "Holati": holat
    };
  });

  const sheet2 = fanlar.map(f => {
    const count = talabalar.filter(t => t.fanIds.includes(f.id)).length;
    return {
      "Fan ID": f.id,
      "Fan Nomi": f.nomi,
      "O'qituvchi": f.oqituvchi,
      "Oylik Narxi": f.narx,
      "O'quvchilar Soni": count,
      "Umumiy Tushum": count * f.narx,
      "O'qituvchi Maoshi (50%)": count * f.narx * 0.5
    };
  });

  const sheet3 = talabalar.map(t => ({
    "ID": t.id,
    "O'quvchi": t.ism + " " + t.familiya,
    "Guruh": guruhlar[t.guruh_id],
    "Sana": "2026-12-09",
    "Davomat Holati": t.davomat || "Keldi"
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet1), "Umumiy_Hisobot");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet2), "Fanlar_Maosh");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet3), "Davomat");
  XLSX.writeFile(wb, "EduFlow_SQL_Baza_2026.xlsx");
  closeExcelModal();
}

// Avto-tekshiruv
if (sessionStorage.getItem('eduflow_auth') === '1') {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appContainer').classList.remove('hidden');
  renderAll();
}
