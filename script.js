
/* ===== MongoDB API data layer ===== */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const slug = s => s.replace(/\s/g, '');

const DEPTS = [
  'Computer Science', 'Information Technology',
  'Software Engineering', 'Mathematics', 'Physics',
  'Chemistry', 'Botany', 'Zoology', 'English',
  'Urdu', 'Economics', 'Business Administration',
  'Education', 'Law'
];

const STATUSES = ['Pending', 'In Review', 'Resolved', 'Rejected'];

let users = [];
let complaints = [];
let me = null;

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function showError(error) {
  toast(error.message || 'An unexpected error occurred.');
}

const isAdmin = () => me && me.role === 'admin';

$('#rDept').innerHTML = DEPTS.map(d => `<option>${d}</option>`).join('');

/* ===== Auth tabs ===== */

$$('.tab').forEach(b => b.onclick = () => {
  $$('.tab').forEach(x => x.classList.toggle('on', x === b));
  $('#loginForm').hidden = b.dataset.t !== 'login';
  $('#regForm').hidden = b.dataset.t !== 'register';
  $('#authMsg').textContent = '';
});

$('#showPass').onchange = e => {
  $('#lPass').type = e.target.checked ? 'text' : 'password';
};

/* ===== Registration ===== */

$('#regForm').onsubmit = async e => {
  e.preventDefault();

  const id = $('#rId').value.trim().toUpperCase();

  $('#authMsg').style.color = 'var(--red)';

  try {
    await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        id,
        name: $('#rName').value.trim(),
        dept: $('#rDept').value,
        pass: $('#rPass').value
      })
    });

    e.target.reset();
    $('.tab[data-t=login]').click();
    $('#lId').value = id;

    $('#authMsg').style.color = 'var(--green)';
    $('#authMsg').textContent = 'Account created. Please log in.';
  } catch (error) {
    $('#authMsg').textContent = error.message;
  }
};

/* ===== Login ===== */

$('#loginForm').onsubmit = async e => {
  e.preventDefault();

  const id = $('#lId').value.trim().toUpperCase();
  const role = $('#lRole').value;

  $('#authMsg').style.color = 'var(--red)';

  try {
    const result = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        id,
        role,
        pass: $('#lPass').value
      })
    });

    me = result.user;
    e.target.reset();

    $('#showPass').checked = false;
    $('#lPass').type = 'password';
    $('#authMsg').textContent = '';

    await loadComplaints();
    enter();
  } catch (error) {
    $('#authMsg').textContent = error.message;
  }
};

/* ===== Logout ===== */

$('#logout').onclick = async () => {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch (error) {
    showError(error);
  }

  me = null;
  complaints = [];

  $('#app').hidden = true;
  $('#auth').hidden = false;
};

/* ===== Load complaints from MongoDB ===== */

async function loadComplaints() {
  complaints = await api('/api/complaints');
}

/* ===== App ===== */

function enter() {
  $('#auth').hidden = true;
  $('#app').hidden = false;

  $('#whoName').textContent =
    `${me.name} (${isAdmin() ? 'Admin' : me.id})`;

  $('#navNew').hidden = isAdmin();
  $('#csvBtn').hidden = !isAdmin();

  $('#navList').textContent =
    isAdmin() ? 'All complaints' : 'My complaints';

  go('home');
}

function go(v) {
  $$('#nav button').forEach(b =>
    b.classList.toggle('on', b.dataset.v === v)
  );

  $$('.view').forEach(s => {
    s.hidden = s.id !== 'v-' + v;
  });

  if (v === 'home') renderHome();
  if (v === 'list') renderList();
}

$$('#nav button').forEach(b => {
  b.onclick = () => go(b.dataset.v);
});

const mine = () => isAdmin()
  ? complaints
  : complaints.filter(c => c.sid === me.id);

/* ===== Complaint card ===== */

function card(c) {
  return `<div class="card" data-id="${esc(c.id)}" tabindex="0">
    <div class="t">
      <b>${esc(c.subject)}</b>
      <span class="badge ${slug(c.status)}">${esc(c.status)}</span>
    </div>
    <div class="m">
      ${esc(c.id)} · ${esc(c.category)} ·
      <span class="pri ${esc(c.priority)}">${esc(c.priority)}</span>
      ${isAdmin() ? ' · ' + esc(c.sname) : ''}
      · ${esc(c.date)}
    </div>
  </div>`;
}

function bindCards(box) {
  box.querySelectorAll('.card').forEach(el => {
    el.onclick = () => openDetail(el.dataset.id);

    el.onkeydown = e => {
      if (e.key === 'Enter') openDetail(el.dataset.id);
    };
  });
}

/* ===== Dashboard ===== */

function renderHome() {
  const list = mine();

  $('#homeTitle').textContent =
    isAdmin() ? 'Admin dashboard' : `Welcome, ${me.name}`;

  const n = s => list.filter(c => c.status === s).length;

  const colors = {
    Pending: 'var(--amber)',
    'In Review': 'var(--blue)',
    Resolved: 'var(--green)',
    Rejected: 'var(--red)'
  };

  $('#stats').innerHTML =
    `<div class="stat" style="--c:var(--ink)">
      <b>${list.length}</b>
      <span>Total complaints</span>
    </div>` +
    STATUSES.map(s =>
      `<div class="stat" style="--c:${colors[s]}">
        <b>${n(s)}</b>
        <span>${s}</span>
      </div>`
    ).join('');

  // Category chart (admin only)
  $('#chartWrap').hidden = !isAdmin() || !list.length;

  if (isAdmin() && list.length) {
    const cnt = {};

    list.forEach(c => {
      cnt[c.category] = (cnt[c.category] || 0) + 1;
    });

    const max = Math.max(...Object.values(cnt));

    $('#chart').innerHTML = Object.entries(cnt)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) =>
        `<div class="bar-row">
          <span>${esc(k)}</span>
          <div class="track">
            <i style="width:${v / max * 100}%"></i>
          </div>
          <b>${v}</b>
        </div>`
      ).join('');
  }

  const recent = list.slice(0, 5);

  $('#recent').innerHTML = recent.length
    ? recent.map(card).join('')
    : `<div class="empty">
        ${isAdmin()
          ? 'No complaints have been submitted yet.'
          : 'You have not submitted any complaint yet. Use “New complaint” to start.'}
      </div>`;

  bindCards($('#recent'));
}

/* ===== Submit complaint ===== */

$('#cForm').onsubmit = async e => {
  e.preventDefault();

  try {
    const result = await api('/api/complaints', {
      method: 'POST',
      body: JSON.stringify({
        category: $('#cCat').value,
        priority: $('#cPri').value,
        subject: $('#cSub').value.trim(),
        desc: $('#cDesc').value.trim()
      })
    });

    await loadComplaints();

    e.target.reset();

    toast(`Complaint submitted. Your ID is ${result.complaint.id}`);
    go('list');
  } catch (error) {
    showError(error);
  }
};

/* ===== Search and filters ===== */

function filtered() {
  const q = $('#fSearch').value.toLowerCase();
  const st = $('#fStatus').value;
  const pr = $('#fPri').value;

  return mine().filter(c =>
    (!st || c.status === st) &&
    (!pr || c.priority === pr) &&
    (`${c.id} ${c.subject} ${c.sname} ${c.category}`)
      .toLowerCase().includes(q)
  );
}

function renderList() {
  $('#listTitle').textContent =
    isAdmin() ? 'All complaints' : 'My complaints';

  const rows = filtered();

  $('#list').innerHTML = rows.length
    ? rows.map(card).join('')
    : '<div class="empty">No complaints match your search.</div>';

  bindCards($('#list'));
}

$('#fSearch').oninput = renderList;
$('#fStatus').onchange = renderList;
$('#fPri').onchange = renderList;

$('#printBtn').onclick = () => {
  document.body.classList.remove('print-dlg');
  window.print();
};

/* ===== CSV export ===== */

$('#csvBtn').onclick = () => {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const head = [
    'ID', 'Student', 'Reg no.', 'Department',
    'Category', 'Priority', 'Status', 'Date',
    'Subject', 'Details', 'Response'
  ];

  const rows = filtered().map(c =>
    [
      c.id, c.sname, c.sid, c.dept,
      c.category, c.priority, c.status,
      c.date, c.subject, c.desc, c.response
    ].map(q).join(',')
  );

  const blob = new Blob(
    ['\ufeff' + [head.map(q).join(','), ...rows].join('\n')],
    { type: 'text/csv' }
  );

  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'complaints.csv';
  a.click();

  URL.revokeObjectURL(a.href);
};

/* ===== Complaint detail dialog ===== */

function openDetail(id) {
  const c = complaints.find(x => x.id === id);

  if (!c) return;

  let h = `<h2>${esc(c.subject)}</h2>
    <span class="badge ${slug(c.status)}">${esc(c.status)}</span>
    <dl class="dl">
      <dt>Complaint ID</dt><dd>${esc(c.id)}</dd>
      <dt>Student</dt>
      <dd>${esc(c.sname)} (${esc(c.sid)})</dd>
      ${c.dept ? `<dt>Department</dt><dd>${esc(c.dept)}</dd>` : ''}
      <dt>Category</dt><dd>${esc(c.category)}</dd>
      <dt>Priority</dt><dd>${esc(c.priority)}</dd>
      <dt>Date</dt><dd>${esc(c.date)}</dd>
      <dt>Details</dt>
      <dd>${esc(c.desc).replace(/\n/g, '<br>')}</dd>
    </dl>`;

  if (c.response) {
    h += `<div class="reply">
      <b>University response:</b><br>
      ${esc(c.response).replace(/\n/g, '<br>')}
    </div>`;
  } else if (!isAdmin()) {
    h += `<p class="hint">
      No response yet. The university will reply here.
    </p>`;
  }

  if (isAdmin()) {
    h += `<div class="admin-box">
      <label>
        Update status
        <select id="aStatus">
          ${STATUSES.map(s =>
            `<option ${s === c.status ? 'selected' : ''}>${s}</option>`
          ).join('')}
        </select>
      </label>
      <label>
        Response to student
        <textarea id="aResp" rows="3">${esc(c.response)}</textarea>
      </label>
      <button class="btn" id="aSave">Save update</button>
    </div>`;
  }

  $('#dlgBody').innerHTML = h;

  const refresh = () => go($('#v-home').hidden ? 'list' : 'home');

  if (isAdmin()) {
    $('#aSave').onclick = async () => {
      try {
        await api(`/api/complaints/${encodeURIComponent(c.id)}`, {
          method: 'PUT',
          body: JSON.stringify({
            status: $('#aStatus').value,
            response: $('#aResp').value.trim()
          })
        });

        await loadComplaints();

        $('#dlg').close();
        toast('Complaint updated');
        refresh();
      } catch (error) {
        showError(error);
      }
    };
  }

  // Admin can delete any complaint; student can withdraw own pending complaint.
  const del = $('#dlgDel');

  del.hidden = !(isAdmin() || c.status === 'Pending');
  del.textContent = isAdmin() ? 'Delete' : 'Withdraw complaint';

  del.onclick = async () => {
    if (!confirm(`Delete complaint ${c.id}? This cannot be undone.`)) {
      return;
    }

    try {
      await api(`/api/complaints/${encodeURIComponent(c.id)}`, {
        method: 'DELETE'
      });

      await loadComplaints();

      $('#dlg').close();
      toast('Complaint deleted');
      refresh();
    } catch (error) {
      showError(error);
    }
  };

  $('#dlg').showModal();
}

$('#dlgClose').onclick = () => $('#dlg').close();

$('#dlgPrint').onclick = () => {
  document.body.classList.add('print-dlg');
  window.print();
};

window.onafterprint = () => {
  document.body.classList.remove('print-dlg');
};

/* ===== Start application and restore session ===== */

async function startApp() {
  try {
    const result = await api('/api/auth/me');

    if (result.user) {
      me = result.user;
      await loadComplaints();
      enter();
    }
  } catch (error) {
    console.error('Session restore failed:', error);
  }
}

startApp();
