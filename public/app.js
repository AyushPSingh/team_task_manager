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
  el.innerHTML = `<div class="alert alert-${type}">
    <span>${type === 'error' ? '⚠️' : '✅'}</span>
    <span>${msg}</span>
  </div>`;
  setTimeout(() => el.innerHTML = '', 5000);
}

// ===== AUTH =====
function toggleAuthMode() {
  isLogin = !isLogin;
  $('authTitle').textContent = isLogin ? 'Welcome Back' : 'Create Account';
  $('authSubtitle').textContent = isLogin ? 'Sign in to access your dashboard' : 'Join TaskFlow to manage your team';
  $('authBtn').textContent = isLogin ? 'Sign In' : 'Create Account';
  $('authSwitchText').textContent = isLogin ? "Don't have an account?" : 'Already have an account?';
  $('authSwitchLink').textContent = isLogin ? 'Create Account' : 'Sign In';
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
    else showAlert(data.message || 'Login failed. Check credentials.');
  } else {
    const name = $('nameInput').value.trim();
    const role = $('roleInput').value;
    if (!name) return showAlert('Full Name is required');
    const data = await api('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });
    if (data.token) { saveLogin(data); }
    else showAlert(data.message || 'Signup failed. Email may already be in use.');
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
    <div class="stat-card primary"><span class="stat-value">${stats.total || 0}</span><span class="stat-label">Total Tasks</span></div>
    <div class="stat-card yellow"><span class="stat-value">${stats.inProgress || 0}</span><span class="stat-label">In Progress</span></div>
    <div class="stat-card green"><span class="stat-value">${stats.done || 0}</span><span class="stat-label">Completed</span></div>
    <div class="stat-card red"><span class="stat-value">${stats.overdue || 0}</span><span class="stat-label">Overdue</span></div>
  `;

  const tasks = await api('/api/tasks');
  const recent = tasks.slice(0, 8);
  
  if (recent.length === 0) {
    $('recentTasks').innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon">📝</span>
        <h3>No tasks yet</h3>
        <p>Your team's tasks will appear here once created.</p>
        <button class="btn btn-primary" onclick="openTaskModal()">Create first task</button>
      </div>
    `;
  } else {
    $('recentTasks').innerHTML = `
      <div style="overflow-x:auto">
        <div class="task-row" style="font-weight:700; color:var(--text2); font-size:12px; text-transform:uppercase; border-bottom:2px solid var(--border)">
          <span>Task Details</span>
          <span>Project</span>
          <span>Assigned</span>
          <span>Status</span>
          <span>Priority</span>
          <span>Actions</span>
        </div>
        ${recent.map(t => renderTaskRow(t)).join('')}
      </div>
    `;
  }
}

function renderTaskRow(t) {
  const overdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
  return `
    <div class="task-row">
      <div class="task-info">
        <span class="title">${t.title}</span>
        ${t.dueDate ? `<span style="font-size:11px; ${overdue ? 'color:var(--red)' : 'color:var(--text2)'}">📅 ${new Date(t.dueDate).toLocaleDateString()}</span>` : ''}
      </div>
      <span class="p-desc" style="margin-bottom:0">${t.project?.name || '-'}</span>
      <span class="p-desc" style="margin-bottom:0">${t.assignedTo?.name || 'Unassigned'}</span>
      <div><span class="badge badge-${t.status}"><span class="badge-dot" style="background:currentColor"></span>${t.status}</span></div>
      <div><span class="badge badge-${t.priority}">${t.priority}</span></div>
      <div class="action-btns">
        <button class="action-btn" onclick="editTask('${t._id}')">✏️</button>
        <button class="action-btn delete" onclick="deleteTask('${t._id}')">🗑️</button>
      </div>
    </div>
  `;
}

// ===== PROJECTS =====
async function loadProjects() {
  allProjects = await api('/api/projects');
  if (allProjects.length === 0) {
    $('projectsList').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1">
        <span class="empty-state-icon">📁</span>
        <h3>No projects found</h3>
        <p>Create your first project to start organizing tasks.</p>
        ${user.role === 'admin' ? '<button class="btn btn-primary" onclick="openProjectModal()">New Project</button>' : ''}
      </div>
    `;
    return;
  }
  $('projectsList').innerHTML = allProjects.map(p => `
    <div class="project-card">
      <div class="p-name">${p.name}</div>
      <div class="p-desc">${p.description || 'No description provided for this project.'}</div>
      <div class="project-footer">
        <div class="project-meta">
          <span>👥 ${p.members?.length || 0} Members</span>
        </div>
        ${user.role === 'admin' ? `
          <div class="action-btns">
            <button class="action-btn" onclick="editProject('${p._id}')">✏️ Edit</button>
            <button class="action-btn delete" onclick="deleteProject('${p._id}')">🗑️</button>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');

  $('filterProject').innerHTML = '<option value="">All Projects</option>' +
    allProjects.map(p => `<option value="${p._id}">${p.name}</option>`).join('');
}

function openProjectModal(editId) {
  $('projEditId').value = editId || '';
  $('projectModalTitle').textContent = editId ? 'Edit Project' : 'Create New Project';
  $('projName').value = '';
  $('projDesc').value = '';

  $('projMembers').innerHTML = allUsers.filter(u => u._id !== user._id).map(u =>
    `<label class="checkbox-tag"><input type="checkbox" value="${u._id}"> <span>${u.name}</span></label>`
  ).join('') || '<p style="color:var(--text2);font-size:13px">Invite team members to your app first!</p>';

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

$('projectForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const members = [...$('projMembers').querySelectorAll('input:checked')].map(cb => cb.value);
  const body = { name: $('projName').value, description: $('projDesc').value, members };
  const editId = $('projEditId').value;

  const res = await api(editId ? `/api/projects/${editId}` : '/api/projects', { 
    method: editId ? 'PUT' : 'POST', 
    body: JSON.stringify(body) 
  });
  
  if (res._id) {
    closeModal('projectModal');
    loadProjects();
  } else {
    showAlert(res.message);
  }
});

async function deleteProject(id) {
  if (!confirm('Warning: Deleting this project will also delete all its tasks. Proceed?')) return;
  await api(`/api/projects/${id}`, { method: 'DELETE' });
  loadProjects();
}

// ===== TASKS =====
async function loadTasks() {
  let url = '/api/tasks?';
  const proj = $('filterProject').value;
  const status = $('filterStatus').value;
  if (proj) url += `project=${proj}&`;
  if (status) url += `status=${status}&`;

  const tasks = await api(url);
  if (tasks.length === 0) {
    $('tasksList').innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon">✅</span>
        <h3>No tasks found</h3>
        <p>Try changing your filters or create a new task.</p>
      </div>
    `;
    return;
  }

  $('tasksList').innerHTML = `
    <div style="overflow-x:auto">
      <div class="task-row" style="font-weight:700; color:var(--text2); font-size:12px; text-transform:uppercase; border-bottom:2px solid var(--border)">
        <span>Task Details</span>
        <span>Project</span>
        <span>Assigned</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Actions</span>
      </div>
      ${tasks.map(t => renderTaskRow(t)).join('')}
    </div>
  `;
}

async function openTaskModal(editId) {
  if (allProjects.length === 0) {
    showAlert('You need to create a Project first!');
    return showPage('projects');
  }

  $('taskEditId').value = editId || '';
  $('taskModalTitle').textContent = editId ? 'Edit Task' : 'Create New Task';
  $('taskTitle').value = '';
  $('taskDesc').value = '';
  $('taskPriority').value = 'medium';
  $('taskStatus').value = 'todo';
  $('taskDue').value = '';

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

  const res = await api(editId ? `/api/tasks/${editId}` : '/api/tasks', { 
    method: editId ? 'PUT' : 'POST', 
    body: JSON.stringify(body) 
  });

  if (res._id) {
    closeModal('taskModal');
    loadTasks();
    if ($('dashboardPage').classList.contains('hidden') === false) loadDashboard();
  } else {
    showAlert(res.message);
  }
});

async function deleteTask(id) {
  if (!confirm('Delete this task forever?')) return;
  await api(`/api/tasks/${id}`, { method: 'DELETE' });
  loadTasks();
  if ($('dashboardPage').classList.contains('hidden') === false) loadDashboard();
}

// ===== DEMO DATA SEEDER =====
async function seedDemoData() {
  if (allProjects.length > 0) {
    if (!confirm('This will add more sample projects and tasks. Continue?')) return;
  }
  
  // 1. Create a Project
  const p1 = await api('/api/projects', { method: 'POST', body: JSON.stringify({ 
    name: 'Website Redesign 🎨', 
    description: 'Modernizing our core platform UI/UX for 2024.' 
  }) });

  const p2 = await api('/api/projects', { method: 'POST', body: JSON.stringify({ 
    name: 'Marketing Campaign 🚀', 
    description: 'Quarterly growth initiatives and ad campaigns.' 
  }) });

  if (p1._id) {
    // 2. Create Tasks for P1
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({
      title: 'Design Hero Section', project: p1._id, priority: 'high', status: 'done'
    }) });
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({
      title: 'Implement Dark Mode', project: p1._id, priority: 'medium', status: 'in-progress'
    }) });
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({
      title: 'Fix Mobile Navigation', project: p1._id, priority: 'high', status: 'todo', dueDate: '2024-12-01'
    }) });
  }

  showAlert('Demo data generated!', 'success');
  loadAllData();
}

// ===== MODALS =====
function closeModal(id) { $(id).classList.add('hidden'); }

document.querySelectorAll('.modal-backdrop').forEach(el => {
  el.addEventListener('click', (e) => { if (e.target === el) el.classList.add('hidden'); });
});

// ===== INIT =====
if (token && user) {
  enterApp();
} else {
  $('authPage').classList.remove('hidden');
  $('appPage').classList.add('hidden');
}
