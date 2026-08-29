(function() {
  const typeOptions = ['Intern', 'Full-time', 'Contract', 'MT', 'Freelance'];

  const reffOptions = [
    'LinkedIn',
    'Kitalulus',
    'Friends',
    'Mum',
    'Deals',
    'Other'
  ];

  const progressOptions = [
    'Submitted',
    'Emailed Back',
    'Assessment',
    'HR Interview',
    'User Interview',
    'LGD',
    'MCU',
    'Not Proceed',
    'Rejected',
    'Offering'
  ];

  const progressDescriptions = {
    'Unassigned': 'Status default, belum ada pergerakan.',
    'Submitted': 'Lamaran sudah berhasil dikirim, menunggu screening CV.',
    'Emailed Back': 'Perusahaan sudah merespons via email (kelengkapan/info lanjutan).',
    'Assessment': 'Berada di tahap tes (psikotes, teknikal, coding, dll).',
    'HR Interview': 'Wawancara dengan HR terkait karakter, culture fit, dan gaji.',
    'User Interview': 'Wawancara dengan User/Manajer terkait hal teknis dan skill.',
    'LGD': 'Tahap Leaderless Group Discussion (Diskusi Kelompok).',
    'MCU': 'Medical Check Up, pemeriksaan riwayat kesehatan sebelum penawaran final.',
    'Not Proceed': 'Proses berhenti di tengah jalan atau lowongan ditutup.',
    'Rejected': 'Sayang sekali, belum lolos di tahap seleksi kali ini.',
    'Offering': 'Lolos semua tahap dan mendapat Offering Letter.'
  };

  const progressBadge = {
    'Submitted': 'badge-slate',
    'Emailed Back': 'badge-slate',
    'Assessment': 'badge-warn',
    'HR Interview': 'badge-warn',
    'User Interview': 'badge-warn',
    'LGD': 'badge-warn',
    'MCU': 'badge-warn',
    'Not Proceed': 'badge-neutral',
    'Rejected': 'badge-bad',
    'Offering': 'badge-good'
  };

  const GRAY_RAMP = [
    '#27272a',
    '#52525b',
    '#71717a',
    '#a1a1aa',
    '#c8c8ce',
    '#dcdce0',
    '#eceef0'
  ];

  const GRAY_RAMP_DARK = [
    '#f4f4f5',
    '#d4d4d8',
    '#a1a1aa',
    '#71717a',
    '#52525b',
    '#3f3f46',
    '#2b2b30'
  ];


  // =========================================================
  // Global States & Pagination
  // =========================================================

  let data = [];

  let wishlistData =
    JSON.parse(localStorage.getItem('wishlistData')) || [];

  let directoryData =
    JSON.parse(localStorage.getItem('directoryData')) || [];

  let currentPage = 1;
  let wishlistPage = 1;
  let directoryPage = 1;

  let activeView =
    localStorage.getItem('jobTrackerView') || 'table';

  const itemsPerPage = 10;

  let sortKey = null;
  let sortDir = 1;

  let filterWishlist = '';

  let filters = {
    q: '',
    type: '',
    reff: '',
    progress: ''
  };

  let progressChart = null;
  let typeChart = null;

  let storageReady = true;

  const $ = id => document.getElementById(id);


  // =========================================================
  // Legacy Data Migration
  // =========================================================

  function migrateLegacyRecord(item) {
    const progressMap = {
      'Assesment': 'Assessment',
      'HR - Intv': 'HR Interview',
      'User - Intv': 'User Interview'
    };

    const typeMap = {
      'Fulltime': 'Full-time'
    };

    return {
      ...item,
      progress: progressMap[item.progress] || item.progress,
      type: typeMap[item.type] || item.type
    };
  }


  // =========================================================
  // Storage
  // =========================================================

  async function loadData() {
    try {
      const storedData = localStorage.getItem('applications');

      if (!storedData) {
        data = [];
        return;
      }

      const parsedData = JSON.parse(storedData);

      if (!Array.isArray(parsedData)) {
        data = [];
        return;
      }

      data = parsedData.map(migrateLegacyRecord);

      localStorage.setItem(
        'applications',
        JSON.stringify(data)
      );

    } catch (e) {
      console.error('Failed to load application data:', e);
      data = [];
      storageReady = false;
    }
  }


  async function persist(showToast) {
    try {
      localStorage.setItem(
        'applications',
        JSON.stringify(data)
      );

      if (showToast) {
        toast('Saved');
      }

    } catch (e) {
      storageReady = false;

      if (showToast) {
        toast('Could not save');
      }
    }
  }


  function persistWishlist() {
    localStorage.setItem(
      'wishlistData',
      JSON.stringify(wishlistData)
    );
  }


  function persistDirectory() {
    localStorage.setItem(
      'directoryData',
      JSON.stringify(directoryData)
    );
  }
  
  /* ---------------- helpers ---------------- */
  function toast(msg) {
    const stack = $('toastStack');
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 200); }, 1800);
  }

  function confirmModal(title, body) {
    return new Promise(resolve => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-overlay active';
      backdrop.innerHTML = `
        <div class="modal-box">
          <div class="modal-title">${title}</div>
          <div class="modal-desc" style="margin-bottom:20px;">${body}</div>
          <div class="modal-actions">
            <button class="btn-modal btn-cancel" id="mCancel">Cancel</button>
            <button class="btn-modal btn-save" id="mOk" style="background:var(--bad); color:#fff; box-shadow:none;">Confirm</button>
          </div>
        </div>`;
      document.body.appendChild(backdrop);

      const close = val => {
        backdrop.classList.remove('active');
        setTimeout(() => { backdrop.remove(); resolve(val); }, 200);
      };

      backdrop.addEventListener('click', e => { if (e.target === backdrop) close(false); });
      backdrop.querySelector('#mCancel').onclick = () => close(false);
      backdrop.querySelector('#mOk').onclick = () => close(true);
    });
  }

  function iconMoon() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>`; }
  function iconSun() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`; }
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    $('themeToggle').innerHTML = dark ? iconSun() : iconMoon();
    localStorage.setItem('jobTrackerTheme', dark ? 'dark' : 'light');
    renderCharts();
  }

  function badgeClass(val) { return progressBadge[val] || 'badge-neutral'; }
  function uid() { return Date.now() + Math.random().toString(16).slice(2); }
  function escapeHtml(s) { return (s || '').toString().replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

  function buildOptionEls(list, current) {
    let html = `<option value="">Unassigned</option>` + list.map(o => `<option value="${o}" ${o === current ? 'selected' : ''}>${o}</option>`).join('');
    if (current && !list.includes(current) && current !== 'OTHER_INPUT') html += `<option value="${current}" selected>${current}</option>`;
    return html;
  }
  function getUrl(link) { if (!link) return ''; return link.startsWith('http') ? link : 'https://' + link; }

  function renderPageNumbers(totalPages, current, containerId, callback) {
    const container = $(containerId);
    if (!container) return;
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= current - 1 && i <= current + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }

    container.innerHTML = pages.map(p => {
      if (p === '...') return `<span style="color:var(--text-mute); padding: 0 4px; align-self: center;">...</span>`;
      return `<button class="btn-page ${p === current ? 'active-page' : ''}" data-page="${p}">${p}</button>`;
    }).join('');

    container.querySelectorAll('button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => callback(parseInt(btn.dataset.page)));
    });
  }

  /* ---------------- NOTIFICATION SYSTEM 🔔 ---------------- */
  function checkNotifications() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueReminders = data.filter(r => {
      if (!r.reminderDate) return false;
      const d = new Date(r.reminderDate);
      return d <= today;
    });

    if (dueReminders.length > 0) {
      $('notifBadge').style.display = 'block';
      $('notifBadge').textContent = dueReminders.length;
    } else {
      $('notifBadge').style.display = 'none';
    }
  }

  $('notifBtn').addEventListener('click', () => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dueReminders = data.filter(r => {
      if (!r.reminderDate) return false;
      const d = new Date(r.reminderDate); return d <= today;
    });

    const list = $('notifList');
    if (dueReminders.length === 0) {
      list.innerHTML = `<div style="text-align:center; color:var(--text-mute); padding:20px;">Tidak ada jadwal yang terlewat atau tertunda.</div>`;
    } else {
      list.innerHTML = dueReminders.map(r => `
         <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border-left: 4px solid var(--warn);">
           <div style="font-weight:bold; margin-bottom:4px; font-size: 15px;">${escapeHtml(r.company)} - ${escapeHtml(r.program)}</div>
           <div style="font-size:13px; color:var(--text-mute); margin-bottom:8px;">📝 ${escapeHtml(r.reminderNote) || 'Tidak ada catatan khusus.'}</div>
           <button class="btn" style="font-size:12px; padding:4px 8px;" onclick="markReminderDone('${r.id}')">Mark as Done ✔️</button>
         </div>
       `).join('');
    }
    $('notifCenterModal').classList.add('active');
  });

  $('closeNotifCenter').addEventListener('click', () => { $('notifCenterModal').classList.remove('active'); });

  window.markReminderDone = function(id) {
    const row = data.find(r => String(r.id) === String(id));
    if (row) {
      row.reminderDate = ''; row.reminderNote = '';
      persist(true);
      checkNotifications();
      $('notifBtn').click();
      renderAll();
    }
  }

  /* ---------------- REMINDER MODAL 🗓️ ---------------- */
  let activeReminderRowId = null;

  function openReminderModal(id) {
    const row = data.find(r => String(r.id) === String(id));
    if (!row) return;
    activeReminderRowId = id;
    $('reminderDateInput').value = row.reminderDate || '';
    $('reminderNoteInput').value = row.reminderNote || '';
    $('reminderModal').classList.add('active');
  }

  $('cancelReminder').addEventListener('click', () => { $('reminderModal').classList.remove('active'); });

  $('saveReminder').addEventListener('click', () => {
    const row = data.find(r => String(r.id) === String(activeReminderRowId));
    if (row) {
      row.reminderDate = $('reminderDateInput').value;
      row.reminderNote = $('reminderNoteInput').value;
      persist(true);
      checkNotifications();
      renderTable();
    }
    $('reminderModal').classList.remove('active');
  });


  /* ---------------- filters & tabs ---------------- */
  function populateFilterSelects() {
    const mk = (id, list, allLabel) => { $(id).innerHTML = `<option value="">${allLabel}</option>` + list.map(o => `<option value="${o}">${o}</option>`).join(''); };
    mk('filterType', typeOptions, 'All types'); mk('filterReff', reffOptions, 'All sources'); mk('filterProgress', progressOptions, 'All stages');
  }

  function getFiltered() {
    return data.filter(r => {
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (!(r.company || '').toLowerCase().includes(q) && !(r.program || '').toLowerCase().includes(q)) return false;
      }
      if (filters.type && r.type !== filters.type) return false;
      if (filters.reff) {
        if (filters.reff === 'Other' && reffOptions.includes(r.reff) && r.reff !== 'Other') return false;
        else if (filters.reff !== 'Other' && r.reff !== filters.reff) return false;
      }
      if (filters.progress && r.progress !== filters.progress) return false;
      return true;
    }).sort((a, b) => {
      if (!sortKey) return 0;
      const av = (a[sortKey] || '').toString().toLowerCase(), bv = (b[sortKey] || '').toString().toLowerCase();
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return 0;
    });
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
      localStorage.setItem('jobTrackerActiveTab', targetId);

      $('tracker-actions').style.display = targetId === 'tab-active' ? 'flex' : 'none';
      $('wishlist-actions').style.display = targetId === 'tab-wishlist' ? 'flex' : 'none';
      $('directory-actions').style.display = targetId === 'tab-directory' ? 'flex' : 'none';
    });
  });

  /* ---------------- table 1: Active Tracker ---------------- */
  const columns = [
    { key: 'company', label: 'Company', sortable: true },
    { key: 'program', label: 'Program', sortable: true },
    { key: 'location', label: 'Location', sortable: true },
    { key: 'type', label: 'Type', sortable: false },
    { key: 'reff', label: 'Source', sortable: false },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'progress', label: 'Status', sortable: false },
  ];

  function renderHead() {
    let html = `<th class="row-index">No</th>`;
    columns.forEach(c => {
      const arrow = sortKey === c.key ? (sortDir === 1 ? '▲' : '▼') : '';
      html += `<th class="${c.sortable ? 'sortable' : ''}" data-key="${c.key}">${c.label}${c.sortable ? `<span class="sort-arrow">${arrow || '↕'}</span>` : ''}</th>`;
    });
    html += `<th style="text-align:center;">Action</th>`;
    $('tableHead').innerHTML = html;

    columns.filter(c => c.sortable).forEach(c => {
      $('tableHead').querySelector(`th[data-key="${c.key}"]`).addEventListener('click', () => {
        if (sortKey === c.key) sortDir *= -1; else { sortKey = c.key; sortDir = 1; }
        localStorage.setItem('jobTrackerSort', JSON.stringify({ key: sortKey, dir: sortDir }));
        renderAll();
      });
    });
  }

  function renderTable() {
    const rows = getFiltered();
    $('resultCount').textContent = `${rows.length} of ${data.length}`;
    $('clearFilters').style.display = (filters.q || filters.type || filters.reff || filters.progress) ? 'inline-flex' : 'none';

    const tbody = $('tableBody');
    if (rows.length === 0) {
      tbody.innerHTML = '';
      $('emptyState').style.display = 'block';
      $('paginationControls').style.display = 'none';
      $('emptyText').textContent = data.length === 0 ? 'No applications yet — add your first one to get started.' : 'No applications match your filters.';
      $('emptyAddBtn').textContent = data.length === 0 ? 'Add application' : 'Clear filters';
      $('emptyAddBtn').onclick = data.length === 0 ? addRow : clearFilters;
      return;
    }

    $('emptyState').style.display = 'none';
    $('paginationControls').style.display = 'flex';

    const totalPages = Math.ceil(rows.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = totalPages || 1;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedRows = rows.slice(startIndex, startIndex + itemsPerPage);

    $('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
    $('prevPage').disabled = currentPage === 1;
    $('nextPage').disabled = currentPage === totalPages;

    renderPageNumbers(totalPages, currentPage, 'pageNumbers', (p) => {
      currentPage = p;
      renderTable();
    });

    const today = new Date(); today.setHours(0, 0, 0, 0);

    tbody.innerHTML = paginatedRows.map((row, index) => {
      let alertIcon = '';
      if (row.reminderDate) {
        const d = new Date(row.reminderDate);
        if (d <= today) alertIcon = `<span title="Cek Notifikasi Lonceng!" style="position:absolute; top:-5px; right:-5px; font-size:12px;">🔴</span>`;
        else alertIcon = `<span title="Reminder Aktif" style="position:absolute; top:-5px; right:-5px; font-size:12px;">🗓️</span>`;
      }

      return `
      <tr data-id="${row.id}">
        <td class="row-index">${startIndex + index + 1}</td>
        <td><input class="cell-input" type="text" value="${escapeHtml(row.company)}" placeholder="Company" data-field="company"></td>
        <td><input class="cell-input" type="text" value="${escapeHtml(row.program)}" placeholder="Program" data-field="program"></td>
        <td><input class="cell-input" type="text" value="${escapeHtml(row.location)}" placeholder="Lokasi" data-field="location"></td>
        <td><select class="cell-select badge-slate" data-field="type">${buildOptionEls(typeOptions, row.type)}</select></td>
        <td>
          ${row.reff === 'OTHER_INPUT'
          ? `<input class="cell-input badge-slate" type="text" data-field="reff" placeholder="Type here..." autofocus>`
          : `<select class="cell-select badge-slate" data-field="reff">${buildOptionEls(reffOptions, row.reff)}</select>`
        }
        </td>
        <td><input class="cell-input" type="date" value="${row.date || ''}" data-field="date"></td>
        <td>
          <div style="display:flex; align-items:center;">
            <select class="cell-select ${badgeClass(row.progress)}" data-field="progress">
              ${buildOptionEls(progressOptions, row.progress)}
            </select>
            ${(row.progress === 'Rejected' && row.rejectNote) ? `<span class="edit-reject-btn" style="margin-left:8px; cursor:pointer; font-size:16px;">📝</span>` : ''}
          </div>
        </td>
        <td style="text-align:center;">
          <div style="display:flex; justify-content:center; gap:8px;">
            <button class="act-btn" data-action="reminder" title="Set Reminder" style="position:relative;">⏰${alertIcon}</button>
            <button class="act-btn" data-action="delete" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('tr').forEach(tr => {
      const id = tr.getAttribute('data-id');

      tr.querySelectorAll('[data-field]').forEach(input => {
        input.addEventListener('change', () => {
          const row = data.find(r => String(r.id) === String(id));
          if (!row) return;
          let val = input.value;
          if (input.dataset.field === 'reff' && val === 'Other') val = 'OTHER_INPUT';
          if (input.dataset.field === 'progress' && val === 'Rejected') { openRejectModal(row, input); return; }
          row[input.dataset.field] = val;
          persist(true);
          if (['type', 'reff', 'progress'].includes(input.dataset.field)) renderTable();
          renderStats(); renderCharts();
        });
      });

      const rejectBtn = tr.querySelector('.edit-reject-btn');
      if (rejectBtn) rejectBtn.addEventListener('click', () => { const row = data.find(r => String(r.id) === String(id)); if (row) openRejectModal(row, null); });

      tr.querySelector('[data-action="reminder"]').addEventListener('click', () => openReminderModal(id));

      tr.querySelector('[data-action="delete"]').addEventListener('click', async () => {
        const row = data.find(r => String(r.id) === String(id));
        const ok = await confirmModal('Delete this application?', `${row.company || 'This entry'} will be permanently removed.`);
        if (!ok) return;
        data = data.filter(r => String(r.id) !== String(id));
        persist(true); renderAll(); checkNotifications();
      });
    });
  }

  function clearFilters() {
    filters = { q: '', type: '', reff: '', progress: '' };
    $('searchInput').value = ''; $('filterType').value = ''; $('filterReff').value = ''; $('filterProgress').value = '';
    renderTable();
  }

  function addRow() {
    const newId = uid();

    data.unshift({ id: newId, company: '', program: '', location: '', type: '', reff: '', date: new Date().toISOString().split('T')[0], progress: 'Submitted', rejectNote: '', reminderDate: '', reminderNote: '' });
    persist(true);

    activeView = 'table';
    localStorage.setItem('jobTrackerView', 'table');
    currentPage = 1;

    filters = { q: '', type: '', reff: '', progress: '' };
    $('searchInput').value = ''; $('filterType').value = ''; $('filterReff').value = ''; $('filterProgress').value = '';

    renderAll();

    setTimeout(() => {
      const panel = $('dataPanel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });

      const newRowCompanyInput = document.querySelector(`#tableBody tr[data-id="${newId}"] input[data-field="company"]`);
      if (newRowCompanyInput) newRowCompanyInput.focus();
    }, 50);
  }

  /* ---------------- WISHLIST & DIRECTORY LOGIC ---------------- */
  const searchWishInput = $('searchWishlist');
  if (searchWishInput) {
    searchWishInput.addEventListener('input', e => {
      filterWishlist = e.target.value.toLowerCase();
      wishlistPage = 1;
      renderWishlist();
    });
  }

  function renderWishlist() {
    const tbody = document.getElementById('wishlistBody'); tbody.innerHTML = '';

    const filteredW = wishlistData.filter(r => (r.company || '').toLowerCase().includes(filterWishlist) || (r.program || '').toLowerCase().includes(filterWishlist));
    if ($('wishlistCount')) $('wishlistCount').textContent = `${filteredW.length} of ${wishlistData.length}`;

    if (filteredW.length === 0) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-mute); padding: 32px;">Tidak ada wishlist perusahaan</td></tr>`; $('wishlistPagination').style.display = 'none'; return; }

    $('wishlistPagination').style.display = 'flex';
    const totalPages = Math.ceil(filteredW.length / itemsPerPage); if (wishlistPage > totalPages) wishlistPage = totalPages || 1;
    const startIndex = (wishlistPage - 1) * itemsPerPage; const paginatedRows = filteredW.slice(startIndex, startIndex + itemsPerPage);

    $('wishlistPageInfo').textContent = `Page ${wishlistPage} of ${totalPages}`;
    $('prevWishlistPage').disabled = wishlistPage === 1;
    $('nextWishlistPage').disabled = wishlistPage === totalPages;

    renderPageNumbers(totalPages, wishlistPage, 'wishlistPageNumbers', (p) => {
      wishlistPage = p;
      renderWishlist();
    });

    const today = new Date(); today.setHours(0, 0, 0, 0);

    paginatedRows.forEach((row, index) => {
      const tr = document.createElement('tr');
      let isExpired = false; let expiredHTML = '';

      if (row.deadline) {
        const dDate = new Date(row.deadline);
        dDate.setHours(0, 0, 0, 0);

        const diffTime = dDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
          isExpired = true;
          expiredHTML = `<div style="font-size: 11px; color: #ef4444; font-weight: bold; margin-top: 4px;">⚠️ Expired</div>`;
        } else if (diffDays <= 7 && diffDays > 0) {
          expiredHTML = `<div style="font-size: 11px; color: var(--warn); font-weight: bold; margin-top: 4px;">⏳ ${diffDays} hari lagi</div>`;
        } else if (diffDays === 0) {
          expiredHTML = `<div style="font-size: 11px; color: var(--warn); font-weight: bold; margin-top: 4px;">⏳ Hari ini!</div>`;
        }
      }

      const linkBtn = row.link ? `<a href="${getUrl(row.link)}" target="_blank" title="Buka Link" style="text-decoration:none; font-size:15px; padding: 4px; border-radius: 4px; background: var(--surface-2); display: flex; align-items: center;">🔗</a>` : ``;
      tr.innerHTML = `
        <td class="row-index">${startIndex + index + 1}</td>
        <td><input type="text" class="cell-input" data-wid="${row.id}" data-wfield="company" value="${escapeHtml(row.company)}" placeholder="Nama Perusahaan"></td>
        <td><input type="text" class="cell-input" data-wid="${row.id}" data-wfield="program" value="${escapeHtml(row.program)}" placeholder="Posisi / Program"></td>
        <td><div style="display:flex; align-items:center; gap:6px;"><input type="url" class="cell-input input-link" data-wid="${row.id}" data-wfield="link" value="${escapeHtml(row.link)}" placeholder="Paste URL Loker...">${linkBtn}</div></td>
        <td><input type="date" class="cell-input" data-wid="${row.id}" data-wfield="deadline" value="${escapeHtml(row.deadline)}" style="${isExpired ? 'color: #ef4444;' : ''}">${expiredHTML}</td>
        <td><input type="text" class="cell-input" data-wid="${row.id}" data-wfield="notes" value="${escapeHtml(row.notes)}" placeholder="Catatan persiapan..."></td>
        <td><div style="display:flex; gap:8px; justify-content:center; align-items:center;"><button class="btn-apply" title="Lamar Sekarang!">💼</button><button class="act-btn" data-action="delete-wishlist" title="Hapus">🗑️</button></div></td>
      `;
      tbody.appendChild(tr);
      tr.querySelectorAll('[data-wid]').forEach(input => { input.addEventListener('change', () => { const wRow = wishlistData.find(r => String(r.id) === String(row.id)); if (wRow) { wRow[input.dataset.wfield] = input.value; persistWishlist(); renderWishlist(); } }); });
      tr.querySelector('.btn-apply').addEventListener('click', async () => {
        const ok = await confirmModal('Pindahkan ke Tracker?', `Sudah selesai apply untuk posisi ${row.company || 'ini'}?`); if (!ok) return;
        wishlistData = wishlistData.filter(r => String(r.id) !== String(row.id)); persistWishlist();
        data.unshift({ id: uid(), company: row.company || '', program: row.program || '', location: '', type: '', reff: '', date: new Date().toISOString().split('T')[0], progress: 'Submitted', rejectNote: '', reminderDate: '', reminderNote: '' });
        persist(true); renderWishlist(); renderAll(); toast('Dipindah ke Active Tracker! 🎉');
      });
      tr.querySelector('[data-action="delete-wishlist"]').addEventListener('click', async () => {
        const ok = await confirmModal('Hapus dari Wishlist?', 'Data ini akan hilang dari daftar.'); if (!ok) return;
        wishlistData = wishlistData.filter(r => String(r.id) !== String(row.id)); persistWishlist(); renderWishlist();
      });
    });
  }
  $('addWishlistBtn').addEventListener('click', () => { wishlistData.unshift({ id: uid(), company: '', program: '', link: '', deadline: '', notes: '' }); persistWishlist(); renderWishlist(); });

  function renderDirectory() {
    const tbody = document.getElementById('directoryBody'); tbody.innerHTML = '';
    if (directoryData.length === 0) { tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-mute); padding: 32px; border:1px solid var(--border); border-radius:12px; background:var(--surface);">Belum ada data perusahaan. </td></tr>`; $('directoryPagination').style.display = 'none'; return; }

    $('directoryPagination').style.display = 'flex';
    const totalPages = Math.ceil(directoryData.length / itemsPerPage); if (directoryPage > totalPages) directoryPage = totalPages || 1;
    const startIndex = (directoryPage - 1) * itemsPerPage; const paginatedRows = directoryData.slice(startIndex, startIndex + itemsPerPage);

    $('directoryPageInfo').textContent = `Page ${directoryPage} of ${totalPages}`;
    $('prevDirPage').disabled = directoryPage === 1;
    $('nextDirPage').disabled = directoryPage === totalPages;

    renderPageNumbers(totalPages, directoryPage, 'directoryPageNumbers', (p) => {
      directoryPage = p;
      renderDirectory();
    });

    const colors = ['#f43f5e', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

    paginatedRows.forEach((row, index) => {
      const tr = document.createElement('tr');
      const initial = (row.company && row.company.trim() !== '') ? row.company.trim().charAt(0).toUpperCase() : '?';
      const color = colors[(row.company || '').length % colors.length];
      const linkBtn = row.portal ? `<a href="${getUrl(row.portal)}" target="_blank" title="Buka Portal" class="btn-portal">🚀</a>` : ``;

      tr.innerHTML = `
        <td style="text-align:center; font-weight:700; color:var(--text-mute); font-size:13px;">${startIndex + index + 1}</td>
        <td>
          <div class="company-cell">
            <div class="company-avatar" style="background:${color};">${initial}</div>
            <input type="text" class="cell-input" style="font-weight:700; font-size:14.5px;" data-did="${row.id}" data-dfield="company" value="${escapeHtml(row.company)}" placeholder="Nama Perusahaan">
          </div>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:8px;">
            <input type="url" class="cell-input input-link" data-did="${row.id}" data-dfield="portal" value="${escapeHtml(row.portal)}" placeholder="https://career.perusahaan.com">
            ${linkBtn}
          </div>
        </td>
        <td>
          <div style="position:relative;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); font-weight:800; color:#e1306c; font-size:15px;">@</span>
            <input type="text" class="cell-input ig-input" style="padding-left:34px;" data-did="${row.id}" data-dfield="instagram" value="${escapeHtml(row.instagram || '')}" placeholder="lifeatcompany">
          </div>
        </td>
        <td><div style="display:flex; justify-content:center;"><button class="act-btn" data-action="delete-directory" title="Hapus">🗑️</button></div></td>
      `;
      tbody.appendChild(tr);

      tr.querySelectorAll('[data-did]').forEach(input => {
        input.addEventListener('change', () => {
          const dRow = directoryData.find(r => String(r.id) === String(row.id));
          if (dRow) { dRow[input.dataset.dfield] = input.value; persistDirectory(); renderDirectory(); }
        });
      });
      tr.querySelector('[data-action="delete-directory"]').addEventListener('click', async () => {
        const ok = await confirmModal('Hapus Profil Perusahaan?', 'Data ini akan terhapus permanen.'); if (!ok) return;
        directoryData = directoryData.filter(r => String(r.id) !== String(row.id)); persistDirectory(); renderDirectory();
      });
    });
  }

  $('addDirectoryBtn').addEventListener('click', () => {
    directoryData.unshift({ id: uid(), company: '', portal: '', instagram: '' });
    persistDirectory(); renderDirectory();
  });

  /* ---------------- DELETE ALL ---------------- */
  async function deleteAllApplications() {
    if (data.length === 0) {
      toast('No applications to delete');
      return;
    }

    const ok = await confirmModal(
      'Delete all applications?',
      `This will permanently delete all ${data.length} applications. This action cannot be undone.`
    );
    if (!ok) return;

    data = [];
    currentPage = 1;
    filters = { q: '', type: '', reff: '', progress: '' };

    $('searchInput').value = '';
    $('filterType').value = '';
    $('filterReff').value = '';
    $('filterProgress').value = '';

    await persist(false);
    renderAll();
    checkNotifications();
    toast('All applications deleted');
  }

  async function deleteAllWishlist() {
    if (wishlistData.length === 0) {
      toast('Wishlist is already empty');
      return;
    }

    const ok = await confirmModal(
      'Delete all wishlist items?',
      `This will permanently delete all ${wishlistData.length} wishlist items. This action cannot be undone.`
    );
    if (!ok) return;

    wishlistData = [];
    wishlistPage = 1;
    filterWishlist = '';
    if ($('searchWishlist')) $('searchWishlist').value = '';

    persistWishlist();
    renderWishlist();
    toast('Wishlist cleared');
  }

  async function deleteAllDirectory() {
    if (directoryData.length === 0) {
      toast('Company Directory is already empty');
      return;
    }

    const ok = await confirmModal(
      'Delete all companies?',
      `This will permanently delete all ${directoryData.length} companies from the directory. This action cannot be undone.`
    );
    if (!ok) return;

    directoryData = [];
    directoryPage = 1;

    persistDirectory();
    renderDirectory();
    toast('Company Directory cleared');
  }

  /* ---------------- reject modal ---------------- */
  let activeRejectRow = null; let activeRejectSelect = null;
  function openRejectModal(row, selectElement) { activeRejectRow = row; activeRejectSelect = selectElement; $('rejectNoteInput').value = row.rejectNote || ''; $('rejectModal').classList.add('active'); $('rejectNoteInput').focus(); }
  $('cancelReject').addEventListener('click', () => { $('rejectModal').classList.remove('active'); if (activeRejectSelect && activeRejectRow) activeRejectSelect.value = activeRejectRow.progress; });
  $('saveReject').addEventListener('click', () => {
    if (!activeRejectRow) return;
    activeRejectRow.progress = 'Rejected';
    activeRejectRow.rejectNote = $('rejectNoteInput').value.trim();
    persist(true);
    renderAll();
    $('rejectModal').classList.remove('active');
  });

  /* ---------------- stats & charts & csv ---------------- */
  function renderStats() {
    const total = data.length;
    const waiting = data.filter(r => ['Submitted', 'Emailed Back', 'Assessment', 'HR Interview', 'User Interview', 'LGD', 'MCU'].includes(r.progress)).length;
    const onProcess = data.filter(r => ['Assessment', 'HR Interview', 'User Interview', 'LGD', 'MCU'].includes(r.progress)).length;
    const offering = data.filter(r => r.progress === 'Offering').length;
    const closed = data.filter(r => ['Rejected', 'Not Proceed'].includes(r.progress)).length;

    const cards = [
      { label: 'Total applications', value: total, sub: 'All time' },
      { label: 'Awaiting response', value: waiting, sub: 'Not yet resolved' },
      { label: 'In active process', value: onProcess, sub: 'Assessment → MCU' },
      { label: 'Offers received', value: offering, sub: total ? `${Math.round(offering / total * 100)}% of total` : '—' },
      { label: 'Closed / declined', value: closed, sub: 'Rejected or not proceeding' },
    ];

    $('statGrid').innerHTML = cards.map(c => `
      <div class="stat-card">
        <div class="stat-top">
          <span class="stat-label">${c.label}</span>
          <span class="stat-dot"></span>
        </div>
        <div class="stat-value">${c.value}</div>
        <div class="stat-sub">${c.sub}</div>
      </div>
    `).join('');
  }

  function renderCharts() {
    const dark = document.documentElement.classList.contains('dark');
    const ramp = dark ? GRAY_RAMP_DARK : GRAY_RAMP;
    const gridColor = dark ? '#2b2b30' : '#e4e4e7';
    const textColor = dark ? '#a1a1aa' : '#71717a';

    // Doughnut Chart (Progress Breakdown)
    const progCounts = {};
    progressOptions.forEach(p => progCounts[p] = 0);
    data.forEach(r => {
      if (r.progress && progCounts.hasOwnProperty(r.progress)) progCounts[r.progress]++;
    });
    
    const progLabels = progressOptions.filter(p => progCounts[p] > 0);
    const progValues = progLabels.map(l => progCounts[l]);
    $('progressTotal').textContent = data.length ? `${data.length} total` : '';

    const ctx1 = document.getElementById('progressChart').getContext('2d');
    if (progressChart) progressChart.destroy();

    if (progLabels.length === 0) {
      $('progressChart').style.display = 'none';
    } else {
      $('progressChart').style.display = 'block';
      progressChart = new Chart(ctx1, {
        type: 'doughnut',
        data: {
          labels: progLabels,
          datasets: [{
            data: progValues,
            backgroundColor: progLabels.map((_, i) => ramp[i % ramp.length]),
            borderWidth: 2,
            borderColor: dark ? '#19191c' : '#ffffff'
          }]
        },
        options: {
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: {
              display: true,
              position: 'right',
              labels: {
                color: textColor,
                boxWidth: 8,
                boxHeight: 8,
                font: { size: 11 },
                padding: 10
              }
            }
          }
        }
      });
    }

    // Bar Chart (Job Type)
    const typeCounts = {};
    typeOptions.forEach(t => typeCounts[t] = 0);
    data.forEach(r => {
      if (r.type && typeCounts.hasOwnProperty(r.type)) typeCounts[r.type]++;
    });
    
    $('typeTotal').textContent = data.length ? `${data.length} total` : '';
    const ctx2 = document.getElementById('typeChart').getContext('2d');
    
    if (typeChart) typeChart.destroy();
    typeChart = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: typeOptions,
        datasets: [{
          data: typeOptions.map(t => typeCounts[t]),
          backgroundColor: ramp[1],
          borderRadius: 6,
          maxBarThickness: 34
        }]
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } }
          },
          y: {
            beginAtZero: true,
            ticks: { precision: 0, color: textColor, font: { size: 11 } },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  function exportCSV() {
    const header = ['Company', 'Program', 'Location', 'Type', 'Source', 'Date', 'Progress', 'Reject Note', 'Reminder Date', 'Reminder Note'];
    const rows = data.map(r => [
      r.company, r.program, r.location, r.type, r.reff, r.date, r.progress, r.rejectNote, r.reminderDate, r.reminderNote
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(','));
    
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'application_tracker.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Exported CSV');
  }

  function parseCSVLine(line) {
    const out = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQ = false;
          }
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQ = true;
        } else if (ch === ',') {
          out.push(cur);
          cur = '';
        } else {
          cur += ch;
        }
      }
    }
    out.push(cur);
    return out;
  }

  function importCSV(file) {
    const reader = new FileReader();
    reader.onload = e => {
      const lines = e.target.result.split(/\r?\n/).filter(l => l.trim().length);
      if (lines.length < 2) {
        toast('No rows found in file');
        return;
      }
      
      const header = lines[0].toLowerCase();
      if (!header.includes('progress') || !header.includes('location')) {
        toast('❌ Salah file! Ini bukan CSV Active Tracker.');
        return;
      }

      const rowsToAdd = lines.slice(1).map(line => {
        const [company, program, location, type, reff, date, progress, rejectNote, reminderDate, reminderNote] = parseCSVLine(line);
        return {
          id: uid(),
          company: company || '',
          program: program || '',
          location: location || '',
          type: typeOptions.includes(type) ? type : '',
          reff: reff || '',
          date: date || new Date().toISOString().split('T')[0],
          progress: progressOptions.includes(progress) ? progress : 'Submitted',
          rejectNote: rejectNote || '',
          reminderDate: reminderDate || '',
          reminderNote: reminderNote || ''
        };
      });
      
      data = [...rowsToAdd, ...data];
      persist(true);
      renderAll();
      checkNotifications();
      toast(`Imported ${rowsToAdd.length} row${rowsToAdd.length === 1 ? '' : 's'}`);
    };
    reader.readAsText(file);
  }

  /* ---------------- EXPORT/IMPORT WISHLIST & DIRECTORY ---------------- */
  function exportWishlistCSV() {
    const header = ['Company', 'Program', 'Link Loker', 'Deadline', 'Notes'];
    const rows = wishlistData.map(r => [
      r.company, r.program, r.link, r.deadline, r.notes
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(','));
    
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wishlist_tracker.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Exported Wishlist CSV');
  }

  function importWishlistCSV(file) {
    const reader = new FileReader();
    reader.onload = e => {
      const lines = e.target.result.split(/\r?\n/).filter(l => l.trim().length);
      if (lines.length < 2) {
        toast('No rows found in file');
        return;
      }
      
      const header = lines[0].toLowerCase();
      if (!header.includes('deadline') || !header.includes('link')) {
        toast('❌ Salah file! Ini bukan CSV Wishlist.');
        return;
      }

      const rowsToAdd = lines.slice(1).map(line => {
        const [company, program, link, deadline, notes] = parseCSVLine(line);
        return {
          id: uid(),
          company: company || '',
          program: program || '',
          link: link || '',
          deadline: deadline || '',
          notes: notes || ''
        };
      });
      
      wishlistData = [...rowsToAdd, ...wishlistData];
      persistWishlist();
      renderWishlist();
      toast(`Imported ${rowsToAdd.length} wishlist row(s)`);
    };
    reader.readAsText(file);
  }

  function exportDirectoryCSV() {
    const header = ['Company Name', 'Career Portal', 'Instagram'];
    const rows = directoryData.map(r => [
      r.company, r.portal, r.instagram
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(','));
    
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'company_directory.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Exported Directory CSV');
  }

  function importDirectoryCSV(file) {
    const reader = new FileReader();
    reader.onload = e => {
      const lines = e.target.result.split(/\r?\n/).filter(l => l.trim().length);
      if (lines.length < 2) {
        toast('No rows found in file');
        return;
      }
      
      const header = lines[0].toLowerCase();
      if (!header.includes('instagram') || !header.includes('portal')) {
        toast('❌ Salah file! Ini bukan CSV Directory.');
        return;
      }

      const rowsToAdd = lines.slice(1).map(line => {
        const [company, portal, instagram] = parseCSVLine(line);
        return {
          id: uid(),
          company: company || '',
          portal: portal || '',
          instagram: instagram || ''
        };
      });
      
      directoryData = [...rowsToAdd, ...directoryData];
      persistDirectory();
      renderDirectory();
      toast(`Imported ${rowsToAdd.length} directory row(s)`);
    };
    reader.readAsText(file);
  }

  /* ---------------- LOGIKA KANBAN & RENDER ---------------- */
  function renderBoard() {
    const board = $('kanbanContainer');
    // Buat Kolom
    board.innerHTML = progressOptions.map(status => `
      <div class="kanban-column" data-status="${status}">
        <div class="kanban-header">
          <span>${status}</span><span class="kanban-count" id="count-${status.replace(/\s/g, '')}">0</span>
        </div>
        <div class="kanban-cards" data-status="${status}"></div>
      </div>
    `).join('');

    board.addEventListener('dragover', (e) => {
      e.preventDefault();
      const speed = 10;
      const edge = 100;
      const rect = board.getBoundingClientRect();
      const x = e.clientX - rect.left;

      if (rect.width - x < edge) {
        board.scrollLeft += speed;
      }
      else if (x < edge) {
        board.scrollLeft -= speed;
      }
    });

    const filteredData = getFiltered();

    // Buat Kartu
    filteredData.forEach(row => {
      if (!row.progress) row.progress = 'Submitted';
      const card = document.createElement('div');
      card.className = 'kanban-card'; card.setAttribute('draggable', 'true'); card.setAttribute('data-id', row.id);

      let alertIcon = '';
      if (row.reminderDate) {
        const d = new Date(row.reminderDate); const today = new Date(); today.setHours(0, 0, 0, 0);
        alertIcon = (d <= today) ? `<span title="Notifikasi Aktif!" style="font-size:12px;">🔴</span>` : `<span title="Reminder" style="font-size:12px;">🗓️</span>`;
      }

      card.innerHTML = `
        <div class="k-card-title">${escapeHtml(row.company) || 'Unnamed Company'} ${alertIcon}</div>
        <div class="k-card-prog">${escapeHtml(row.program) || 'Posisi belum diisi'}</div>
        <div class="k-card-foot">
          <span class="k-badge ${badgeClass(row.progress)}">${row.type || 'N/A'}</span>
          <span style="font-size:11px; color:var(--text-mute); font-weight:600;">${row.date}</span>
        </div>
      `;

      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', row.id);
        setTimeout(() => card.classList.add('dragging'), 0);
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));

      const col = board.querySelector(`.kanban-cards[data-status="${row.progress}"]`);
      if (col) col.appendChild(card);
    });

    progressOptions.forEach(status => {
      const col = board.querySelector(`.kanban-column[data-status="${status}"]`);
      const cardsArea = col.querySelector('.kanban-cards');
      col.querySelector('.kanban-count').textContent = cardsArea.children.length;

      // Event Menerima Drop
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
      col.addEventListener('dragleave', e => col.classList.remove('drag-over'));
      col.addEventListener('drop', e => {
        e.preventDefault(); col.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain');
        const newStatus = col.getAttribute('data-status');
        const row = data.find(r => String(r.id) === String(id));

        if (row && row.progress !== newStatus) {
          if (newStatus === 'Rejected') {
            row.progress = 'Rejected';
            openRejectModal(row, null);
          } else {
            row.progress = newStatus; persist(true); renderAll();
          }
        }
      });
    });
  }

  /* ---------------- SMART INSIGHTS  ---------------- */
  function analyzeRejections() {
    let rejectedRows = data.filter(r => r.progress === 'Rejected' && r.rejectNote && r.rejectNote.trim() !== '');
    const insightPanel = document.getElementById('insightPanel');
    const insightText = document.getElementById('insightText');

    if (!insightPanel || !insightText) return;

    if (rejectedRows.length < 2) {
      insightPanel.style.display = 'none';
      return;
    }

    rejectedRows.sort((a, b) => new Date(b.date) - new Date(a.date));

    const recentRejections = rejectedRows.slice(0, 5);

    const categories = {
      'Ghosting / Ditolak Tanpa Proses (Screening Awal)':
        ['ghosting', 'tanpa kabar', 'langsung ditolak', 'maganghub', 'magang hub', 'reach out', 'ga diminta', 'tidak dipanggil', 'tidak ada respon', 'ga direspon', 'screening', 'auto reject', 'kacang'],

      'CV & Portofolio (Kurang Sesuai / Kalah Saing)':
        ['cv', 'resume', 'portofolio', 'porto', 'kandidat', 'kalah saing', 'pengalaman', 'belum sesuai', 'kualifikasi', 'format', 'ats'],

      'Tahap Tes (Psikotes, Bahasa, Pengetahuan)':
        ['tes', 'psikotes', 'inggris', 'english', 'toefl', 'pengetahuan umum', 'assessment', 'Assessment', 'logika', 'logic', 'gagal tes', 'skor'],

      'Interview (HR & User/Teknis)':
        ['wawancara', 'interview', 'hr', 'user', 'kuliah', 'pengalaman', 'teknis', 'tools', 'excel', 'python', 'sql', 'looker', 'tableau', 'power bi', 'powerbi', 'data analyst', 'algoritma', 'k-means', 'machine learning', 'menjawab', 'ngeblank', 'gugup', 'studi kasus', 'praktek'],

      'Medical Check Up (MCU)':
        ['mcu', 'medical', 'kesehatan', 'penyakit', 'mata minus', 'gigi', 'berlubang', 'fisik', 'rontgen', 'darah', 'tekanan', 'buta warna', 'silinder']
    };

    let scores = {
      'Ghosting / Ditolak Tanpa Proses (Screening Awal)': 0,
      'CV & Portofolio (Kurang Sesuai / Kalah Saing)': 0,
      'Tahap Tes (Psikotes, Bahasa, Pengetahuan)': 0,
      'Interview (HR & User/Teknis)': 0,
      'Medical Check Up (MCU)': 0
    };

    let totalMatches = 0;

    recentRejections.forEach(row => {
      const note = row.rejectNote.toLowerCase();
      for (const [category, keywords] of Object.entries(categories)) {
        keywords.forEach(kw => {
          if (note.includes(kw)) { scores[category]++; totalMatches++; }
        });
      }
    });

    insightPanel.style.display = 'block';

    if (totalMatches === 0) {
      insightText.innerHTML = `Dari <b>${recentRejections.length} catatan evaluasi terbarumu</b>, sistem belum nemuin pola kendalanya. <br><span style="display:inline-block; margin-top:6px;"><b>Saran:</b> Coba kasih <i>keyword</i> spesifik (Misal: <i>"Kalah saing Porto"</i>, <i>"Ngeblank ditanya SQL"</i>, atau <i>"Gagal MCU gigi berlubang"</i>).</span>`;
      return;
    }

    let highestCat = '';
    let maxScore = 0;
    for (const [cat, score] of Object.entries(scores)) {
      if (score > maxScore) { maxScore = score; highestCat = cat; }
    }

    insightText.innerHTML = `Berdasarkan <b>${recentRejections.length} riwayat penolakan terbarumu</b>, tantangan terbesarmu <b>saat ini</b> ada di area: <b style="color:var(--warn);">${highestCat}</b>. <br><span style="display:inline-block; margin-top:6px;"><b>Saran Strategi:</b> Karena ini adalah kelemahan terbarumu, fokuskan evaluasi di bagian ini. Jangan sampai jatuh di lubang yang sama buat <i>apply</i> berikutnya!</span>`;
  }

  function renderAll() {
    renderStats(); renderCharts(); checkNotifications();
    analyzeRejections();

    // Tampilkan tombol yang aktif
    if (activeView === 'table') {
      $('btnTableView').classList.add('active'); $('btnBoardView').classList.remove('active');
      $('btnTableView').style.background = 'var(--surface)'; $('btnBoardView').style.background = 'transparent';
      $('tableContainer').style.display = 'block'; $('kanbanContainer').style.display = 'none';
      renderHead(); renderTable();
    } else {
      $('btnBoardView').classList.add('active'); $('btnTableView').classList.remove('active');
      $('btnBoardView').style.background = 'var(--surface)'; $('btnTableView').style.background = 'transparent';
      $('tableContainer').style.display = 'none';

      const hasData = getFiltered().length > 0;
      $('emptyState').style.display = hasData ? 'none' : 'block';
      $('paginationControls').style.display = 'none';
      
      if (hasData) {
        $('kanbanContainer').style.display = 'flex';
        renderBoard();
      } else {
        $('kanbanContainer').style.display = 'none';
      }
    }
  }

  // Event Listener Tombol Toggle
  $('btnTableView').addEventListener('click', () => { activeView = 'table'; localStorage.setItem('jobTrackerView', 'table'); renderAll(); });
  $('btnBoardView').addEventListener('click', () => { activeView = 'board'; localStorage.setItem('jobTrackerView', 'board'); renderAll(); });

  /* ---------------- KABEL TOMBOL UTAMA (EVENT LISTENERS) 🔌 ---------------- */
  $('addBtn').addEventListener('click', addRow);
  $('deleteAllBtn').addEventListener('click', deleteAllApplications);
  $('deleteAllWishlistBtn').addEventListener('click', deleteAllWishlist);
  $('deleteAllDirectoryBtn').addEventListener('click', deleteAllDirectory);
  $('prevPage').addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  $('nextPage').addEventListener('click', () => { currentPage++; renderTable(); });

  $('prevWishlistPage').addEventListener('click', () => { if (wishlistPage > 1) { wishlistPage--; renderWishlist(); } });
  $('nextWishlistPage').addEventListener('click', () => { wishlistPage++; renderWishlist(); });

  $('prevDirPage').addEventListener('click', () => { if (directoryPage > 1) { directoryPage--; renderDirectory(); } });
  $('nextDirPage').addEventListener('click', () => { directoryPage++; renderDirectory(); });

  $('exportBtn').addEventListener('click', exportCSV);
  $('importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importCSV(f); e.target.value = ''; });
  $('exportWishlistBtn').addEventListener('click', exportWishlistCSV);
  $('importWishlistFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importWishlistCSV(f); e.target.value = ''; });
  $('exportDirectoryBtn').addEventListener('click', exportDirectoryCSV);
  $('importDirectoryFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importDirectoryCSV(f); e.target.value = ''; });
  $('searchInput').addEventListener('input', e => { filters.q = e.target.value; renderTable(); });
  $('filterType').addEventListener('change', e => { filters.type = e.target.value; renderTable(); });
  $('filterReff').addEventListener('change', e => { filters.reff = e.target.value; renderTable(); });
  $('filterProgress').addEventListener('change', e => { filters.progress = e.target.value; renderTable(); });
  $('clearFilters').addEventListener('click', clearFilters);

  $('themeToggle').addEventListener('click', () => { applyTheme(!document.documentElement.classList.contains('dark')); });

  /* ---------------- KEYBOARD SHORTCUTS 🥷 ---------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    }

    if (e.ctrlKey && e.key === '/') {
      e.preventDefault();
      const trackerTab = document.querySelector('.tab-btn[data-target="tab-active"]');
      if (trackerTab) trackerTab.click();
      setTimeout(() => $('searchInput').focus(), 100);
    }

    if (e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      const trackerTab = document.querySelector('.tab-btn[data-target="tab-active"]');
      if (trackerTab) trackerTab.click();
      $('addBtn').click();
    }
  });

  // INIT
  (async function init() {
    try {
      const savedSort = localStorage.getItem('jobTrackerSort');
      if (savedSort) { const parsed = JSON.parse(savedSort); sortKey = parsed.key; sortDir = parsed.dir; }
    } catch (e) { }

    const savedTheme = localStorage.getItem('jobTrackerTheme');
    let isDark = savedTheme ? (savedTheme === 'dark') : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    $('themeToggle').innerHTML = isDark ? iconSun() : iconMoon();

    // AUTO-DARK MODE LISTENER DARI SISTEM OS 
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('jobTrackerTheme')) {
          applyTheme(e.matches);
        }
      });
    }

    populateFilterSelects();
    await loadData();
    renderAll();
    renderWishlist();
    renderDirectory();

    const savedTab = localStorage.getItem('jobTrackerActiveTab');
    if (savedTab) {
      const tabToClick = document.querySelector(`.tab-btn[data-target="${savedTab}"]`);
      if (tabToClick) tabToClick.click();
    }

    if (!storageReady) { toast('Storage unavailable — changes stay for this session only'); }
  })();

})();