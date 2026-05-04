// ===== STATE =====
let token = localStorage.getItem('token');
let user = JSON.parse(localStorage.getItem('user') || 'null');
let isLogin = true;
let allUsers = [];
let allProjects = [];

const API = '';

// ===== HELPERS =====
function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(API + path, { ...opts, headers }).then(r => r.json());
}

function $(id) { return document.getElementById(id); }

function showAlert(msg, type = 'error') {
  const el = $('authAlert');
  el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
  setTimeout(() => el.innerHTML = '', 4000);
}

// ===== AUTH =====
function toggleAuthMode() {
  isLogin = !isLogin;
  $('authTitle').textContent = isLogin ? 'Welcome Back' : 'Create Account';
  $('authSubtitle').textContent = isLogin ? 'Sign in to your account' : 'Sign up to get started';
  $('authBtn').textContent = isLogin ? 'Sign In' : 'Sign Up';
  $('authSwitchText').textContent = isLogin ? "Don't have an account? " : 'Already have an account? ';
  $('authSwitchLink').textContent = isLogin ? 'Sign Up' : 'Sign In';
  $('nameGroup').classList.toggle('hidden', isLogin);
  $('roleGroup').classList.toggle('hidden', isLogin);
}

$('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('emailInput').value.trim();
  const password = $('passwordInput').value;

  if (isLogin) {
    const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (data.token) { saveLogin(data); }
    else showAlert(data.message || 'Login failed');
  } else {
    const name = $('nameInput').value.trim();
    const role = $('roleInput').value;
    if (!name) return showAlert('Name is required');
    const data = await api('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });
    if (data.token) { saveLogin(data); }
    else showAlert(data.message || 'Signup failed');
  }
});

function saveLogin(data) {
  token = data.token;
  user = { _id: data._id, name: data.name, email: data.email, role: data.role };
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  enterApp();
}

function logout() {
  token = null; user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  $('authPage').classList.remove('hidden');
  $('appPage').classList.add('hidden');
}

function enterApp() {
  $('authPage').classList.add('hidden');
  $('appPage').classList.remove('hidden');
  $('userName').textContent = user.name;
  $('userRole').textContent = user.role;
  $('userAvatar').textContent = user.name.charAt(0).toUpperCase();

  // Hide admin-only buttons for members
  if (user.role !== 'admin') {
    $('addProjectBtn').classList.add('hidden');
  } else {
    $('addProjectBtn').classList.remove('hidden');
  }

  loadAllData();
}

async function loadAllData() {
  allUsers = await api('/api/auth/users');
  allProjects = await api('/api/projects');
  showPage('dashboard');
}

// ===== NAVIGATION =====
function showPage(page) {
  ['dashboard', 'projects', 'tasks'].forEach(p => {
    $(p + 'Page').classList.toggle('hidden', p !== page);
    $('nav' + p.charAt(0).toUpperCase() + p.slice(1)).classList.toggle('active', p === page);
  });

  if (page === 'dashboard') loadDashboard();
  else if (page === 'projects') loadProjects();
  else if (page === 'tasks') loadTasks();
}

// ===== DASHBOARD =====
async function loadDashboard() {
  const stats = await api('/api/tasks/dashboard');
  $('statsGrid').innerHTML = `
    <div class="stat-card purple"><div class="stat-number">${stats.total}</div><div class="stat-label">Total Tasks</div></div>
    <div class="stat-card blue"><div class="stat-number">${stats.todo}</div><div class="stat-label">To Do</div></div>
    <div class="stat-card yellow"><div class="stat-number">${stats.inProgress}</div><div class="stat-label">In Progress</div></div>
    <div class="stat-card green"><div class="stat-number">${stats.done}</div><div class="stat-label">Completed</div></div>
    <div class="stat-card red"><div class="stat-number">${stats.overdue}</div><div class="stat-label">Overdue</div></div>
  `;

  const tasks = await api('/api/tasks');
  const recent = tasks.slice(0, 5);
  if (recent.length === 0) {
    $('recentTasks').innerHTML = '<div class="empty-state"><p>No tasks yet. Create your first task!</p></div>';
  } else {
    $('recentTasks').innerHTML = `<table><thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Priority</th><th>Due</th></tr></thead><tbody>` +
      recent.map(t => `<tr>
        <td>${t.title}</td>
        <td>${t.project?.name || '-'}</td>
        <td><span class="badge badge-${t.status}">${t.status}</span></td>
        <td><span class="badge badge-${t.priority}">${t.priority}</span></td>
        <td>${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
      </tr>`).join('') + '</tbody></table>';
  }
}

// ===== PROJECTS =====
async function loadProjects() {
  allProjects = await api('/api/projects');
  if (allProjects.length === 0) {
    $('projectsList').innerHTML = '<div class="empty-state"><p>No projects yet.</p></div>';
    return;
  }
  $('projectsList').innerHTML = allProjects.map(p => `
    <div class="card">
      <div class="card-header">
        <h3>${p.name}</h3>
        ${user.role === 'admin' ? `<div class="action-btns">
          <button class="action-btn" onclick="editProject('${p._id}')">✏️ Edit</button>
          <button class="action-btn delete" onclick="deleteProject('${p._id}')">🗑️ Delete</button>
        </div>` : ''}
      </div>
      <p style="color:var(--text2);font-size:14px;margin-bottom:12px">${p.description || 'No description'}</p>
      <div style="font-size:13px;color:var(--text2)">
        <span>Owner: ${p.owner?.name || '-'}</span> · 
        <span>Members: ${p.members?.map(m => m.name).join(', ') || 'None'}</span>
      </div>
    </div>
  `).join('');

  // Update filter dropdown
  $('filterProject').innerHTML = '<option value="">All Projects</option>' +
    allProjects.map(p => `<option value="${p._id}">${p.name}</option>`).join('');
}

function openProjectModal(editId) {
  $('projEditId').value = editId || '';
  $('projectModalTitle').textContent = editId ? 'Edit Project' : 'New Project';
  $('projName').value = '';
  $('projDesc').value = '';

  // Populate members checkboxes
  $('projMembers').innerHTML = allUsers.filter(u => u._id !== user._id).map(u =>
    `<label class="checkbox-item"><input type="checkbox" value="${u._id}"> ${u.name} (${u.role})</label>`
  ).join('') || '<p style="padding:8px;color:var(--text2);font-size:13px">No other users yet</p>';

  if (editId) {
    const p = allProjects.find(x => x._id === editId);
    if (p) {
      $('projName').value = p.name;
      $('projDesc').value = p.description || '';
      const memberIds = p.members.map(m => m._id);
      $('projMembers').querySelectorAll('input[type=checkbox]').forEach(cb => {
        if (memberIds.includes(cb.value)) cb.checked = true;
      });
    }
  }

  $('projectModal').classList.remove('hidden');
}

function editProject(id) { openProjectModal(id); }

async function deleteProject(id) {
  if (!confirm('Delete this project and all its tasks?')) return;
  await api(`/api/projects/${id}`, { method: 'DELETE' });
  loadProjects();
}

$('projectForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const members = [...$('projMembers').querySelectorAll('input:checked')].map(cb => cb.value);
  const body = { name: $('projName').value, description: $('projDesc').value, members };
  const editId = $('projEditId').value;

  if (editId) {
    await api(`/api/projects/${editId}`, { method: 'PUT', body: JSON.stringify(body) });
  } else {
    await api('/api/projects', { method: 'POST', body: JSON.stringify(body) });
  }

  closeModal('projectModal');
  loadProjects();
});

// ===== TASKS =====
async function loadTasks() {
  let url = '/api/tasks?';
  const proj = $('filterProject').value;
  const status = $('filterStatus').value;
  if (proj) url += `project=${proj}&`;
  if (status) url += `status=${status}&`;

  const tasks = await api(url);
  if (tasks.length === 0) {
    $('tasksList').innerHTML = '<div class="empty-state"><p>No tasks found.</p></div>';
    return;
  }

  $('tasksList').innerHTML = `<div class="card"><table><thead><tr><th>Task</th><th>Project</th><th>Assigned To</th><th>Status</th><th>Priority</th><th>Due</th><th>Actions</th></tr></thead><tbody>` +
    tasks.map(t => {
      const overdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
      return `<tr>
        <td>${t.title}</td>
        <td>${t.project?.name || '-'}</td>
        <td>${t.assignedTo?.name || '-'}</td>
        <td><span class="badge badge-${t.status}">${t.status}</span></td>
        <td><span class="badge badge-${t.priority}">${t.priority}</span></td>
        <td style="${overdue ? 'color:var(--red)' : ''}">${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'} ${overdue ? '⚠️' : ''}</td>
        <td><div class="action-btns">
          <button class="action-btn" onclick="editTask('${t._id}')">✏️</button>
          <button class="action-btn delete" onclick="deleteTask('${t._id}')">🗑️</button>
        </div></td>
      </tr>`;
    }).join('') + '</tbody></table></div>';

  // Update project filter
  $('filterProject').innerHTML = '<option value="">All Projects</option>' +
    allProjects.map(p => `<option value="${p._id}" ${p._id === proj ? 'selected' : ''}>${p.name}</option>`).join('');
}

async function openTaskModal(editId) {
  $('taskEditId').value = editId || '';
  $('taskModalTitle').textContent = editId ? 'Edit Task' : 'New Task';
  $('taskTitle').value = '';
  $('taskDesc').value = '';
  $('taskPriority').value = 'medium';
  $('taskStatus').value = 'todo';
  $('taskDue').value = '';

  // Populate dropdowns
  $('taskProject').innerHTML = allProjects.map(p => `<option value="${p._id}">${p.name}</option>`).join('');
  $('taskAssign').innerHTML = '<option value="">Unassigned</option>' +
    allUsers.map(u => `<option value="${u._id}">${u.name}</option>`).join('');

  if (editId) {
    const tasks = await api('/api/tasks');
    const t = tasks.find(x => x._id === editId);
    if (t) {
      $('taskTitle').value = t.title;
      $('taskDesc').value = t.description || '';
      $('taskProject').value = t.project?._id || '';
      $('taskAssign').value = t.assignedTo?._id || '';
      $('taskPriority').value = t.priority;
      $('taskStatus').value = t.status;
      $('taskDue').value = t.dueDate ? t.dueDate.split('T')[0] : '';
    }
  }

  $('taskModal').classList.remove('hidden');
}

function editTask(id) { openTaskModal(id); }

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  await api(`/api/tasks/${id}`, { method: 'DELETE' });
  loadTasks();
}

$('taskForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    title: $('taskTitle').value,
    description: $('taskDesc').value,
    project: $('taskProject').value,
    assignedTo: $('taskAssign').value || null,
    priority: $('taskPriority').value,
    status: $('taskStatus').value,
    dueDate: $('taskDue').value || null
  };
  const editId = $('taskEditId').value;

  if (editId) {
    await api(`/api/tasks/${editId}`, { method: 'PUT', body: JSON.stringify(body) });
  } else {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify(body) });
  }

  closeModal('taskModal');
  loadTasks();
});

// ===== MODALS =====
function closeModal(id) { $(id).classList.add('hidden'); }

// Close modal on backdrop click
document.querySelectorAll('.modal-backdrop').forEach(el => {
  el.addEventListener('click', (e) => {
    if (e.target === el) el.classList.add('hidden');
  });
});

// ===== INIT =====
if (token && user) {
  enterApp();
} else {
  $('authPage').classList.remove('hidden');
  $('appPage').classList.add('hidden');
}
