/* ============================================================
   RewardBoard — app.js
   All data stored in localStorage. Export to CSV for Excel/Sheets.
   Teacher password: admin / teacher123 (changeable in settings)
   ============================================================ */

// ── DEFAULT DATA ──────────────────────────────────────────────

const DEFAULT_STUDENTS = [
  { id: 1, name: 'Aarav Sharma',  cls: 'Class 5A', points: 320, badges: ['Math Star', 'Leadership'] },
  { id: 2, name: 'Priya Patel',   cls: 'Class 5A', points: 280, badges: ['Top Reader', 'Creative'] },
  { id: 3, name: 'Rohan Verma',   cls: 'Class 5B', points: 260, badges: ['Sports Champ'] },
  { id: 4, name: 'Sneha Gupta',   cls: 'Class 5B', points: 240, badges: ['Helper', 'Science Pro'] },
  { id: 5, name: 'Karan Singh',   cls: 'Class 6A', points: 310, badges: ['Math Star', 'Perfect Attend.'] },
  { id: 6, name: 'Anjali Mehta',  cls: 'Class 6A', points: 195, badges: ['Creative'] },
  { id: 7, name: 'Dev Joshi',     cls: 'Class 6B', points: 175, badges: ['Top Reader'] },
  { id: 8, name: 'Riya Nair',     cls: 'Class 6B', points: 290, badges: ['Helper', 'Leadership'] },
];

const BADGE_OPTIONS = [
  'Math Star', 'Top Reader', 'Sports Champ', 'Helper',
  'Creative', 'Science Pro', 'Perfect Attend.', 'Leadership',
  'Best Behavior', 'Science Fair', 'Art Award', 'Music Star'
];

// ── STATE ──────────────────────────────────────────────────────

let students    = load('rp_students') || DEFAULT_STUDENTS;
let teacherPass = load('rp_pass')     || 'teacher123';
let teacherUser = load('rp_user')     || 'admin';
let schoolName  = load('rp_school')   || 'Student Reward Points';
let editingId   = null;
let selBadges   = [];

// ── STORAGE HELPERS ──────────────────────────────────────────

function load(key)   { try { return JSON.parse(localStorage.getItem(key)); } catch(_) { return null; } }
function save(key, v){ localStorage.setItem(key, JSON.stringify(v)); }
function saveStudents(){ save('rp_students', students); }

// ── SORTING & FILTERING ──────────────────────────────────────

function sortedStudents() {
  const by = (document.getElementById('sort-by') || {}).value || 'points';
  return [...students].sort((a, b) => {
    if (by === 'name')  return a.name.localeCompare(b.name);
    if (by === 'class') return a.cls.localeCompare(b.cls) || b.points - a.points;
    return b.points - a.points;
  });
}

function filteredStudents(sortedArr, searchId, classId) {
  const q   = (document.getElementById(searchId)?.value || '').toLowerCase();
  const cls = document.getElementById(classId)?.value || '';
  return sortedArr.filter(s =>
    (!q   || s.name.toLowerCase().includes(q) || s.cls.toLowerCase().includes(q)) &&
    (!cls || s.cls === cls)
  );
}

function getClasses() {
  return [...new Set(students.map(s => s.cls))].sort();
}

function updateClassFilters() {
  const classes = getClasses();
  ['filter-class', 'parent-filter-class'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = el.value;
    el.innerHTML = '<option value="">All Classes</option>' +
      classes.map(c => `<option value="${c}">${c}</option>`).join('');
    el.value = cur;
  });
}

// ── RANK HTML ─────────────────────────────────────────────────

function rankHTML(i) {
  if (i === 0) return `<span class="rank-badge rank-1">1</span>`;
  if (i === 1) return `<span class="rank-badge rank-2">2</span>`;
  if (i === 2) return `<span class="rank-badge rank-3">3</span>`;
  return `<span class="rank-badge rank-other">${i + 1}</span>`;
}

function ptsClass(p) {
  if (p >= 300) return 'pts-high';
  if (p < 150)  return 'pts-low';
  return 'pts-mid';
}

// ── RENDER TEACHER TABLE ──────────────────────────────────────

function renderTable() {
  const all      = sortedStudents();
  const filtered = filteredStudents(all, 'search-input', 'filter-class');
  const tbody    = document.getElementById('student-tbody');
  const empty    = document.getElementById('empty-state');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    renderStats(all);
    return;
  }
  empty.style.display = 'none';

  tbody.innerHTML = filtered.map(s => {
    const rank = all.findIndex(x => x.id === s.id);
    const badges = s.badges.map(b => `<span class="chip">${b}</span>`).join('');
    return `<tr>
      <td>${rankHTML(rank)}</td>
      <td style="font-weight:600">${s.name}</td>
      <td style="color:var(--gray-500)">${s.cls}</td>
      <td><span class="pts-pill ${ptsClass(s.points)}">${s.points} pts</span></td>
      <td><div class="badge-list">${badges}</div></td>
      <td><div class="action-cell">
        <button class="btn-row-edit" onclick="openEditModal(${s.id})">Edit</button>
        <button class="btn-row-del"  onclick="deleteStudent(${s.id})">Del</button>
      </div></td>
    </tr>`;
  }).join('');

  renderStats(all);
}

// ── STATS ─────────────────────────────────────────────────────

function renderStats(all) {
  const arr = all || sortedStudents();
  const total   = students.length;
  const totalPts = students.reduce((a, b) => a + b.points, 0);
  const top     = arr[0];
  const classes = getClasses().length;
  const avg     = total ? Math.round(totalPts / total) : 0;

  document.getElementById('stats-row').innerHTML = `
    <div class="stat-card" style="animation-delay:.05s">
      <div class="slabel">Total Students</div>
      <div class="svalue">${total}</div>
    </div>
    <div class="stat-card" style="animation-delay:.1s">
      <div class="slabel">Total Points</div>
      <div class="svalue">${totalPts.toLocaleString()}</div>
    </div>
    <div class="stat-card" style="animation-delay:.15s">
      <div class="slabel">Avg Points</div>
      <div class="svalue">${avg}</div>
    </div>
    <div class="stat-card" style="animation-delay:.2s">
      <div class="slabel">Top Student</div>
      <div class="svalue small">${top ? top.name : '—'}</div>
      ${top ? `<div class="saccent">${top.points} pts</div>` : ''}
    </div>
    <div class="stat-card" style="animation-delay:.25s">
      <div class="slabel">Classes</div>
      <div class="svalue">${classes}</div>
    </div>
  `;
}

// ── RENDER PARENT TABLE ───────────────────────────────────────

function renderParentTable() {
  const all      = [...students].sort((a, b) => b.points - a.points);
  const filtered = filteredStudents(all, 'parent-search', 'parent-filter-class');
  const tbody    = document.getElementById('parent-tbody');

  tbody.innerHTML = filtered.map(s => {
    const rank   = all.findIndex(x => x.id === s.id);
    const badges = s.badges.map(b => `<span class="chip">${b}</span>`).join('');
    return `<tr>
      <td>${rankHTML(rank)}</td>
      <td style="font-weight:600">${s.name}</td>
      <td style="color:var(--gray-500)">${s.cls}</td>
      <td><span class="pts-pill ${ptsClass(s.points)}">${s.points} pts</span></td>
      <td><div class="badge-list">${badges}</div></td>
    </tr>`;
  }).join('');
}

// ── TABS ──────────────────────────────────────────────────────

function switchTab(name) {
  ['students', 'preview', 'settings'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('active', t === name);
    document.getElementById(`view-${t}`).classList.toggle('active', t === name);
  });

  if (name === 'preview') buildPreview();
  if (name === 'settings') loadSettingsForm();
}

function buildPreview() {
  const all = [...students].sort((a, b) => b.points - a.points);
  const rows = all.map(s => {
    const rank   = all.findIndex(x => x.id === s.id);
    const badges = s.badges.map(b => `<span class="chip">${b}</span>`).join('');
    return `<tr>
      <td>${rankHTML(rank)}</td>
      <td style="font-weight:600">${s.name}</td>
      <td style="color:var(--gray-500)">${s.cls}</td>
      <td><span class="pts-pill ${ptsClass(s.points)}">${s.points} pts</span></td>
      <td><div class="badge-list">${badges}</div></td>
    </tr>`;
  }).join('');

  document.getElementById('preview-inner').innerHTML = `
    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th style="width:52px">Rank</th>
            <th>Student Name</th>
            <th style="width:120px">Class</th>
            <th style="width:110px">Points</th>
            <th>Badges</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="readonly-notice">Read-only view · Contact your teacher to update points</p>
  `;
}

// ── MODAL ─────────────────────────────────────────────────────

function openAddModal() {
  editingId = null;
  selBadges = [];
  document.getElementById('modal-title').textContent = 'Add Student';
  document.getElementById('m-name').value   = '';
  document.getElementById('m-class').value  = '';
  document.getElementById('m-points').value = '';
  renderBadgeGrid();
  document.getElementById('modal-overlay').style.display = 'flex';
  setTimeout(() => document.getElementById('m-name').focus(), 100);
}

function openEditModal(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  editingId = id;
  selBadges = [...s.badges];
  document.getElementById('modal-title').textContent = 'Edit Student';
  document.getElementById('m-name').value   = s.name;
  document.getElementById('m-class').value  = s.cls;
  document.getElementById('m-points').value = s.points;
  renderBadgeGrid();
  document.getElementById('modal-overlay').style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}

function renderBadgeGrid() {
  document.getElementById('badge-grid').innerHTML = BADGE_OPTIONS.map(b =>
    `<span class="badge-toggle ${selBadges.includes(b) ? 'on' : ''}" onclick="toggleBadge('${b}')">${b}</span>`
  ).join('');
}

function toggleBadge(b) {
  if (selBadges.includes(b)) selBadges = selBadges.filter(x => x !== b);
  else selBadges.push(b);
  renderBadgeGrid();
}

function saveStudent() {
  const name   = document.getElementById('m-name').value.trim();
  const cls    = document.getElementById('m-class').value.trim();
  const points = Math.max(0, parseInt(document.getElementById('m-points').value) || 0);

  if (!name) { alert('Please enter the student name.'); return; }
  if (!cls)  { alert('Please enter the class / section.'); return; }

  if (editingId !== null) {
    const s = students.find(x => x.id === editingId);
    Object.assign(s, { name, cls, points, badges: [...selBadges] });
  } else {
    students.push({ id: Date.now(), name, cls, points, badges: [...selBadges] });
  }

  saveStudents();
  updateClassFilters();
  renderTable();
  closeModal();
}

function deleteStudent(id) {
  const s = students.find(x => x.id === id);
  if (!s || !confirm(`Delete "${s.name}"? This cannot be undone.`)) return;
  students = students.filter(x => x.id !== id);
  saveStudents();
  updateClassFilters();
  renderTable();
}

// ── EXPORT CSV ────────────────────────────────────────────────

function exportCSV() {
  const sorted = [...students].sort((a, b) => b.points - a.points);
  const header = ['Rank', 'Student Name', 'Class', 'Points', 'Badges'];
  const rows   = sorted.map((s, i) => [
    i + 1, s.name, s.cls, s.points, s.badges.join('; ')
  ]);
  const csv = [header, ...rows]
    .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const a = document.createElement('a');
  a.href     = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `student_reward_points_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

// ── AUTH ──────────────────────────────────────────────────────

function doLogin() {
  const u   = document.getElementById('login-user').value.trim();
  const p   = document.getElementById('login-pass').value;
  const err = document.getElementById('login-error');

  if (u === teacherUser && p === teacherPass) {
    err.classList.remove('visible');
    showScreen('teacher-panel');
    updateClassFilters();
    renderTable();
  } else {
    err.classList.add('visible');
    document.getElementById('login-pass').value = '';
    document.getElementById('login-pass').focus();
  }
}

function doLogout() {
  showScreen('login-screen');
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
}

function showParentView() {
  document.getElementById('parent-school-display').textContent = schoolName;
  showScreen('parent-panel');
  updateClassFilters();
  renderParentTable();
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ── SETTINGS ─────────────────────────────────────────────────

function loadSettingsForm() {
  document.getElementById('school-name-input').value = schoolName;
  ['cur-pass','new-pass','confirm-pass'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('pass-error').classList.remove('visible');
  document.getElementById('pass-success').classList.remove('visible');
  document.getElementById('school-success').classList.remove('visible');
}

function changePassword() {
  const cur     = document.getElementById('cur-pass').value;
  const nw      = document.getElementById('new-pass').value;
  const confirm = document.getElementById('confirm-pass').value;
  const err     = document.getElementById('pass-error');
  const ok      = document.getElementById('pass-success');

  err.classList.remove('visible');
  ok.classList.remove('visible');

  if (cur !== teacherPass) {
    err.textContent = 'Current password is incorrect.';
    err.classList.add('visible'); return;
  }
  if (nw.length < 6) {
    err.textContent = 'New password must be at least 6 characters.';
    err.classList.add('visible'); return;
  }
  if (nw !== confirm) {
    err.textContent = 'Passwords do not match.';
    err.classList.add('visible'); return;
  }

  teacherPass = nw;
  save('rp_pass', teacherPass);
  ok.textContent = 'Password updated successfully!';
  ok.classList.add('visible');
  ['cur-pass','new-pass','confirm-pass'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

function saveSchoolName() {
  const val = document.getElementById('school-name-input').value.trim();
  if (!val) return;
  schoolName = val;
  save('rp_school', schoolName);
  document.getElementById('school-success').textContent = 'School name saved!';
  document.getElementById('school-success').classList.add('visible');
  setTimeout(() => {
    document.getElementById('school-success').classList.remove('visible');
  }, 2500);
}

function clearAllData() {
  if (!confirm('This will permanently delete ALL student records. Are you sure?')) return;
  if (!confirm('This action CANNOT be undone. Confirm final deletion?')) return;
  students = [];
  saveStudents();
  updateClassFilters();
  renderTable();
}

// ── KEYBOARD SHORTCUTS ────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const active = document.activeElement;
    if (active && (active.id === 'login-user' || active.id === 'login-pass')) doLogin();
    if (active && active.closest('.modal')) saveStudent();
  }
  if (e.key === 'Escape') closeModal();
});

// ── INIT ──────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Set default screen based on localStorage state
  showScreen('login-screen');
  updateClassFilters();
});
