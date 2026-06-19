// ============================================================
// LeadFlow CRM — Frontend JavaScript
// ============================================================

const API = '';   // Empty = same origin (backend serves frontend)
let currentFilter = 'all';
let allLeads = [];
let editingId = null;

// ============================================================
// AUTH
// ============================================================
async function checkAuth() {
  try {
    const res = await fetch(`${API}/api/auth/me`, { credentials: 'include' });
    const data = await res.json();
    if (data.loggedIn) {
      document.getElementById('sidebar-user').textContent = data.username;
      showApp();
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
}

async function login() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');

  if (!username || !password) {
    showAlert(errEl, 'Please enter username and password.');
    return;
  }

  try {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('sidebar-user').textContent = data.username;
      showApp();
    } else {
      showAlert(errEl, data.error || 'Login failed.');
    }
  } catch {
    showAlert(errEl, 'Cannot connect to server.');
  }
}

async function logout() {
  await fetch(`${API}/api/auth/logout`, { method: 'POST', credentials: 'include' });
  showLogin();
}

// Allow Enter key on login form
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !document.getElementById('login-screen').classList.contains('hidden')) {
    login();
  }
});

// ============================================================
// UI ROUTING
// ============================================================
function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  showPage('dashboard');
}

function showLogin() {
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('login-password').value = '';
}

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById(`page-${page}`).classList.add('active');
  const navEl = document.getElementById(`nav-${page}`);
  if (navEl) navEl.classList.add('active');

  if (page === 'dashboard') loadDashboard();
  if (page === 'leads')     loadLeads();
  if (page === 'add') {
    resetForm();
    document.getElementById('nav-leads').classList.remove('active');
  }
}

// ============================================================
// DASHBOARD
// ============================================================
async function loadDashboard() {
  try {
    const res  = await fetch(`${API}/api/leads/stats/summary`, { credentials: 'include' });
    const data = await res.json();

    document.getElementById('stat-total').textContent     = data.total || 0;
    document.getElementById('stat-new').textContent       = data.byStatus?.new || 0;
    document.getElementById('stat-contacted').textContent = data.byStatus?.contacted || 0;
    document.getElementById('stat-converted').textContent = data.byStatus?.converted || 0;
    document.getElementById('stat-month').textContent     = data.thisMonth || 0;
  } catch {}

  // Recent leads
  try {
    const res   = await fetch(`${API}/api/leads`, { credentials: 'include' });
    const leads = await res.json();
    const recent = leads.slice(0, 5);
    const container = document.getElementById('recent-leads-list');

    if (recent.length === 0) {
      container.innerHTML = `<div class="empty-state"><p>No leads yet. <a class="link" onclick="showPage('add')">Add your first lead →</a></p></div>`;
      return;
    }

    container.innerHTML = recent.map(l => `
      <div class="recent-lead-row" onclick="openLead(${l.id})">
        <div>
          <div class="lead-name">${escHtml(l.name)}</div>
          <div class="lead-email">${escHtml(l.email)}</div>
        </div>
        <div class="lead-source">${escHtml(l.source)}</div>
        <div><span class="status-badge badge-${l.status}">${l.status}</span></div>
        <div style="font-size:0.78rem;color:var(--gray-400)">${timeAgo(l.created_at)}</div>
      </div>
    `).join('');
  } catch {}
}

// ============================================================
// LEADS LIST
// ============================================================
async function loadLeads() {
  try {
    const res = await fetch(`${API}/api/leads`, { credentials: 'include' });
    allLeads  = await res.json();
    renderLeads();
  } catch {
    document.getElementById('leads-list').innerHTML =
      '<div class="empty-state"><p>Failed to load leads. Check your connection.</p></div>';
  }
}

function renderLeads() {
  const search  = (document.getElementById('search-input')?.value || '').toLowerCase();
  const filtered = allLeads.filter(l => {
    const matchStatus = currentFilter === 'all' || l.status === currentFilter;
    const matchSearch = !search ||
      l.name.toLowerCase().includes(search) ||
      l.email.toLowerCase().includes(search) ||
      (l.source || '').toLowerCase().includes(search);
    return matchStatus && matchSearch;
  });

  const container = document.getElementById('leads-list');

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No leads found.</p>
        <button class="btn btn-primary" onclick="showPage('add')">＋ Add Lead</button>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="leads-header">
      <div>Name / Email</div>
      <div>Source</div>
      <div>Status</div>
      <div>Added</div>
      <div>Actions</div>
    </div>
    ${filtered.map(l => `
      <div class="lead-row status-${l.status}" onclick="openLead(${l.id})">
        <div>
          <div class="lead-name">${escHtml(l.name)}</div>
          <div class="lead-email">${escHtml(l.email)}</div>
        </div>
        <div><span class="lead-source">${escHtml(l.source || 'Website')}</span></div>
        <div>
          <select class="quick-status" onclick="event.stopPropagation()" onchange="quickStatus(${l.id}, this.value)">
            ${['new','contacted','converted','lost'].map(s =>
              `<option value="${s}" ${l.status===s?'selected':''}>${capitalize(s)}</option>`
            ).join('')}
          </select>
        </div>
        <div style="font-size:0.8rem;color:var(--gray-400)">${timeAgo(l.created_at)}</div>
        <div class="lead-actions" onclick="event.stopPropagation()">
          <button class="btn btn-ghost btn-icon" title="Edit" onclick="editLead(${l.id})">✏️</button>
          <button class="btn btn-ghost btn-icon" title="Delete" onclick="deleteLead(${l.id})">🗑️</button>
        </div>
      </div>
    `).join('')}
  `;
}

function setFilter(status, btn) {
  currentFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderLeads();
}

function filterLeads() { renderLeads(); }

// ============================================================
// LEAD DETAIL MODAL
// ============================================================
async function openLead(id) {
  try {
    const res  = await fetch(`${API}/api/leads/${id}`, { credentials: 'include' });
    const lead = await res.json();

    document.getElementById('modal-name').textContent = lead.name;
    document.getElementById('modal-body').innerHTML = `
      <div class="modal-detail-row">
        <div class="modal-detail-label">Email</div>
        <div class="modal-detail-value">${escHtml(lead.email)}</div>
      </div>
      <div class="modal-detail-row">
        <div class="modal-detail-label">Phone</div>
        <div class="modal-detail-value">${escHtml(lead.phone || '—')}</div>
      </div>
      <div class="modal-detail-row">
        <div class="modal-detail-label">Source</div>
        <div class="modal-detail-value">${escHtml(lead.source || '—')}</div>
      </div>
      <div class="modal-detail-row">
        <div class="modal-detail-label">Status</div>
        <div class="modal-detail-value"><span class="status-badge badge-${lead.status}">${lead.status}</span></div>
      </div>
      <div class="modal-detail-row">
        <div class="modal-detail-label">Added</div>
        <div class="modal-detail-value">${new Date(lead.created_at).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}</div>
      </div>
      ${lead.notes ? `
        <div class="modal-detail-label" style="margin-top:14px">Notes</div>
        <div class="modal-notes">${escHtml(lead.notes)}</div>
      ` : ''}
    `;

    document.getElementById('modal-edit-btn').onclick = () => { closeModal(); editLead(id); };
    document.getElementById('modal-delete-btn').onclick = () => { closeModal(); deleteLead(id); };

    document.getElementById('modal-overlay').classList.remove('hidden');
  } catch {}
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modal-overlay'))
    document.getElementById('modal-overlay').classList.add('hidden');
}

// ============================================================
// ADD / EDIT LEAD FORM
// ============================================================
function resetForm() {
  editingId = null;
  document.getElementById('lead-id').value    = '';
  document.getElementById('f-name').value     = '';
  document.getElementById('f-email').value    = '';
  document.getElementById('f-phone').value    = '';
  document.getElementById('f-source').value   = 'Website';
  document.getElementById('f-status').value   = 'new';
  document.getElementById('f-notes').value    = '';
  document.getElementById('form-title').textContent = 'Add New Lead';
  document.getElementById('save-btn').textContent   = 'Save Lead';
  document.getElementById('form-error').classList.add('hidden');
  document.getElementById('form-success').classList.add('hidden');
}

async function editLead(id) {
  showPage('add');
  try {
    const res  = await fetch(`${API}/api/leads/${id}`, { credentials: 'include' });
    const lead = await res.json();

    editingId = id;
    document.getElementById('lead-id').value    = id;
    document.getElementById('f-name').value     = lead.name;
    document.getElementById('f-email').value    = lead.email;
    document.getElementById('f-phone').value    = lead.phone || '';
    document.getElementById('f-source').value   = lead.source || 'Website';
    document.getElementById('f-status').value   = lead.status;
    document.getElementById('f-notes').value    = lead.notes || '';
    document.getElementById('form-title').textContent = 'Edit Lead';
    document.getElementById('save-btn').textContent   = 'Save Changes';
    document.getElementById('nav-leads').classList.remove('active');
    document.getElementById('nav-add').classList.add('active');
  } catch {
    showToast('Failed to load lead data.');
  }
}

async function saveLead() {
  const errEl  = document.getElementById('form-error');
  const succEl = document.getElementById('form-success');
  const name   = document.getElementById('f-name').value.trim();
  const email  = document.getElementById('f-email').value.trim();

  if (!name || !email) {
    showAlert(errEl, 'Name and email are required.');
    return;
  }

  const payload = {
    name,
    email,
    phone:  document.getElementById('f-phone').value.trim(),
    source: document.getElementById('f-source').value,
    status: document.getElementById('f-status').value,
    notes:  document.getElementById('f-notes').value.trim()
  };

  const isEdit = !!editingId;
  const url    = isEdit ? `${API}/api/leads/${editingId}` : `${API}/api/leads`;
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      showAlert(succEl, isEdit ? 'Lead updated successfully!' : 'Lead added successfully!');
      errEl.classList.add('hidden');
      showToast(isEdit ? '✅ Lead updated' : '✅ Lead added');
      setTimeout(() => { resetForm(); showPage('leads'); }, 1000);
    } else {
      showAlert(errEl, data.error || 'Failed to save lead.');
    }
  } catch {
    showAlert(errEl, 'Server error. Please try again.');
  }
}

function cancelForm() {
  resetForm();
  showPage('leads');
}

// ============================================================
// DELETE
// ============================================================
async function deleteLead(id) {
  if (!confirm('Delete this lead? This action cannot be undone.')) return;
  try {
    const res = await fetch(`${API}/api/leads/${id}`, {
      method: 'DELETE', credentials: 'include'
    });
    if (res.ok) {
      showToast('🗑️ Lead deleted');
      loadLeads();
    } else {
      showToast('Failed to delete lead.');
    }
  } catch {
    showToast('Server error.');
  }
}

// ============================================================
// QUICK STATUS UPDATE
// ============================================================
async function quickStatus(id, status) {
  try {
    const res = await fetch(`${API}/api/leads/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      showToast(`Status → ${capitalize(status)}`);
      const lead = allLeads.find(l => l.id === id);
      if (lead) {
        lead.status = status;
        renderLeads();
      }
    }
  } catch {}
}

// ============================================================
// HELPERS
// ============================================================
function showAlert(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3000);
}

function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function capitalize(s) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)      return 'just now';
  if (diff < 3600)    return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400)   return `${Math.floor(diff/3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff/86400)}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'numeric', month:'short' });
}

// ============================================================
// BOOT
// ============================================================
checkAuth();
