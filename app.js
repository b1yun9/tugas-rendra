(() => {
  'use strict';

  const STORAGE_KEY = 'tkj_inventaris_rendra_v2';
  const THEME_KEY = 'tkj_inventaris_theme_v1';
  const OVERVIEW_CIRC = 2 * Math.PI * 46; // r = 46
  const MINI_CIRC = 2 * Math.PI * 38;     // r = 38

  let devices = [];
  let deleteTargetId = null;
  let toastTimer = null;

  // DOM Elements
  const deviceGrid = document.getElementById('deviceGrid');
  const emptyState = document.getElementById('emptyState');
  const resultCount = document.getElementById('resultCount');

  const searchInput = document.getElementById('searchInput');
  const filterKategori = document.getElementById('filterKategori');
  const filterKondisi = document.getElementById('filterKondisi');

  const btnTambah = document.getElementById('btnTambah');
  const btnExport = document.getElementById('btnExport');
  const btnReset = document.getElementById('btnReset');
  const btnTambahMobile = document.getElementById('btnTambahMobile');
  const btnExportMobile = document.getElementById('btnExportMobile');
  const btnResetMobile = document.getElementById('btnResetMobile');
  const btnClearFilter = document.getElementById('btnClearFilter');

  // Theme & Hamburger
  const themeButtons = document.querySelectorAll('.theme-btn');
  const btnHamburger = document.getElementById('btnHamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  // Device Modal
  const deviceModal = document.getElementById('deviceModal');
  const modalTitle = document.getElementById('modalTitle');
  const deviceForm = document.getElementById('deviceForm');
  const fieldId = document.getElementById('fieldId');
  const fieldNama = document.getElementById('fieldNama');
  const fieldMerk = document.getElementById('fieldMerk');
  const fieldRak = document.getElementById('fieldRak');
  const fieldKategori = document.getElementById('fieldKategori');
  const fieldKondisi = document.getElementById('fieldKondisi');
  const formError = document.getElementById('formError');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnCancelModal = document.getElementById('btnCancelModal');
  const btnSaveModal = document.getElementById('btnSaveModal');

  // Delete Modal
  const deleteModal = document.getElementById('deleteModal');
  const deleteTargetName = document.getElementById('deleteTargetName');
  const btnCloseDelete = document.getElementById('btnCloseDelete');
  const btnCancelDelete = document.getElementById('btnCancelDelete');
  const btnConfirmDelete = document.getElementById('btnConfirmDelete');

  // Reset Modal
  const resetModal = document.getElementById('resetModal');
  const btnCloseReset = document.getElementById('btnCloseReset');
  const btnCancelReset = document.getElementById('btnCancelReset');
  const btnConfirmReset = document.getElementById('btnConfirmReset');

  // Toast / Alert & Loader
  const pageLoader = document.getElementById('pageLoader');
  const loaderStatus = document.getElementById('loaderStatus');
  const loaderPercent = document.getElementById('loaderPercent');
  const loaderBarFill = document.getElementById('loaderBarFill');
  const toastEl = document.getElementById('toast');
  const toastIcon = document.getElementById('toastIcon');
  const toastText = document.getElementById('toastText');
  const btnCloseToast = document.getElementById('btnCloseToast');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toastEl.hidden = true;
  }

  function showToast(message, variant = 'default') {
    toastEl.classList.remove('toast--danger', 'toast--success');
    if (variant === 'danger') {
      toastEl.classList.add('toast--danger');
      toastIcon.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/></svg>';
    } else if (variant === 'success') {
      toastEl.classList.add('toast--success');
      toastIcon.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/></svg>';
    } else {
      toastIcon.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2"/></svg>';
    }

    toastText.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, variant === 'danger' ? 4200 : 3000);
  }

  // Theme Management (Cream Mode / Light Mode)
  function applyTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'cream';
    document.documentElement.setAttribute('data-theme', validTheme);
    localStorage.setItem(THEME_KEY, validTheme);

    themeButtons.forEach((btn) => {
      const isMatch = btn.dataset.themeValue === validTheme;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    applyTheme(saved || 'cream');
  }

  // Hamburger Menu Management
  function setMobileMenuOpen(open) {
    mobileMenu.hidden = !open;
    btnHamburger.setAttribute('aria-expanded', String(open));
    btnHamburger.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
  }

  async function fetchSeedData() {
    const response = await fetch('data.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  }

  async function initData() {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          devices = parsed;
          render();
          return;
        }
      } catch {
        // Ignore corrupted cache and reload from data.json
      }
    }

    try {
      devices = await fetchSeedData();
      saveToStorage();
    } catch {
      devices = [];
      showToast('Gagal memuat data.json. Pastikan halaman dibuka lewat server.');
    }
    render();
  }

  function getFilteredDevices() {
    const q = searchInput.value.trim().toLowerCase();
    const kat = filterKategori.value;
    const kon = filterKondisi.value;

    return devices
      .filter((item) => {
        const matchSearch =
          !q ||
          item.nama.toLowerCase().includes(q) ||
          item.merk.toLowerCase().includes(q) ||
          item.rak.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q);
        const matchKat = kat === 'all' || item.kategori === kat;
        const matchKon = kon === 'all' || item.kondisi === kon;
        return matchSearch && matchKat && matchKon;
      })
      .sort((a, b) => a.id.localeCompare(b.id, 'id', { numeric: true }));
  }

  function setMiniRing(circleId, ratio) {
    const el = document.getElementById(circleId);
    const len = Math.max(0, Math.min(1, ratio)) * MINI_CIRC;
    el.style.strokeDasharray = `${len.toFixed(2)} ${MINI_CIRC.toFixed(2)}`;
    el.style.strokeDashoffset = '0';
  }

  function updateStats() {
    const total = devices.length;
    const baik = devices.filter((d) => d.kondisi === 'Baik').length;
    const perbaikan = devices.filter((d) => d.kondisi === 'Perbaikan').length;
    const rusak = devices.filter((d) => d.kondisi === 'Rusak').length;

    const pct = (count) => (total === 0 ? 0 : Math.round((count / total) * 100));

    document.getElementById('totalAlat').textContent = total;
    document.getElementById('legendBaik').textContent = baik;
    document.getElementById('legendPerbaikan').textContent = perbaikan;
    document.getElementById('legendRusak').textContent = rusak;

    document.getElementById('pctBaik').textContent = `${pct(baik)}%`;
    document.getElementById('countBaik').textContent = `${baik} Unit`;

    document.getElementById('pctPerbaikan').textContent = `${pct(perbaikan)}%`;
    document.getElementById('countPerbaikan').textContent = `${perbaikan} Unit`;

    document.getElementById('pctRusak').textContent = `${pct(rusak)}%`;
    document.getElementById('countRusak').textContent = `${rusak} Unit`;

    setMiniRing('ringBaik', total ? baik / total : 0);
    setMiniRing('ringPerbaikan', total ? perbaikan / total : 0);
    setMiniRing('ringRusak', total ? rusak / total : 0);

    // Persentase kondisi lab = proporsi unit dalam kondisi baik
    document.getElementById('pctLab').textContent = `${pct(baik)}%`;
    document.getElementById('pctLabRing').textContent = `${pct(baik)}%`;
    setMiniRing('ringLab', total ? baik / total : 0);

    const segBaik = document.getElementById('segBaik');
    const segPerbaikan = document.getElementById('segPerbaikan');
    const segRusak = document.getElementById('segRusak');

    if (total === 0) {
      [segBaik, segPerbaikan, segRusak].forEach((seg) => {
        seg.style.strokeDasharray = `0 ${OVERVIEW_CIRC.toFixed(2)}`;
        seg.style.strokeDashoffset = '0';
      });
      return;
    }

    const lenBaik = (baik / total) * OVERVIEW_CIRC;
    const lenPerbaikan = (perbaikan / total) * OVERVIEW_CIRC;
    const lenRusak = (rusak / total) * OVERVIEW_CIRC;

    segBaik.style.strokeDasharray = `${lenBaik.toFixed(2)} ${OVERVIEW_CIRC.toFixed(2)}`;
    segBaik.style.strokeDashoffset = '0';

    segPerbaikan.style.strokeDasharray = `${lenPerbaikan.toFixed(2)} ${OVERVIEW_CIRC.toFixed(2)}`;
    segPerbaikan.style.strokeDashoffset = `${(-lenBaik).toFixed(2)}`;

    segRusak.style.strokeDasharray = `${lenRusak.toFixed(2)} ${OVERVIEW_CIRC.toFixed(2)}`;
    segRusak.style.strokeDashoffset = `${(-(lenBaik + lenPerbaikan)).toFixed(2)}`;
  }

  function statusClass(kondisi) {
    if (kondisi === 'Baik') return 'status-badge--baik';
    if (kondisi === 'Perbaikan') return 'status-badge--perbaikan';
    return 'status-badge--rusak';
  }

  function renderGrid() {
    const filtered = getFilteredDevices();
    resultCount.textContent = `Menampilkan ${filtered.length} dari ${devices.length} perangkat`;

    if (filtered.length === 0) {
      deviceGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    deviceGrid.innerHTML = filtered
      .map(
        (item) => `
      <article class="device-card" data-id="${escapeHtml(item.id)}">
        <div class="card-top">
          <span class="card-code">${escapeHtml(item.id)}</span>
          <span class="status-badge ${statusClass(item.kondisi)}">${escapeHtml(item.kondisi)}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(item.nama)}</h3>
          <dl class="card-specs">
            <div class="spec-row">
              <dt>
                <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M6 4.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m-1 0a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0"/>
                  <path d="M2 1h4.586a1 1 0 0 1 .707.293l7 7a1 1 0 0 1 0 1.414l-4.586 4.586a1 1 0 0 1-1.414 0l-7-7A1 1 0 0 1 1 6.586V2a1 1 0 0 1 1-1m0 5.586 7 7L13.586 9l-7-7H2z"/>
                </svg>
                Merk / Brand
              </dt>
              <dd>${escapeHtml(item.merk)}</dd>
            </div>
            <div class="spec-row">
              <dt>
                <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path fill-rule="evenodd" d="M6 3.5A1.5 1.5 0 0 1 7.5 2h1A1.5 1.5 0 0 1 10 3.5v1A1.5 1.5 0 0 1 8.5 6v1H14a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0V8h-5v.5a.5.5 0 0 1-1 0V8h-5v.5a.5.5 0 0 1-1 0v-1A.5.5 0 0 1 2 7h5.5V6A1.5 1.5 0 0 1 6 4.5zM8.5 5a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5zM0 11.5A1.5 1.5 0 0 1 1.5 10h1A1.5 1.5 0 0 1 4 11.5v1A1.5 1.5 0 0 1 2.5 14h-1A1.5 1.5 0 0 1 0 12.5zm1.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm4.5.5A1.5 1.5 0 0 1 7.5 10h1a1.5 1.5 0 0 1 1.5 1.5v1A1.5 1.5 0 0 1 8.5 14h-1A1.5 1.5 0 0 1 6 12.5zm1.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm4.5.5a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5zm1.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5z"/>
                </svg>
                Kategori
              </dt>
              <dd>${escapeHtml(item.kategori)}</dd>
            </div>
            <div class="spec-row">
              <dt>
                <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M12.166 8.94c-.524 1.062-1.234 2.12-1.96 3.07A32 32 0 0 1 8 14.58a32 32 0 0 1-2.206-2.57c-.726-.95-1.436-2.008-1.96-3.07C3.304 7.867 3 6.862 3 6a5 5 0 0 1 10 0c0 .862-.305 1.867-.834 2.94M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10"/>
                  <path d="M8 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4m0 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                </svg>
                Nomor Rak / Meja
              </dt>
              <dd>${escapeHtml(item.rak)}</dd>
            </div>
          </dl>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-secondary btn-card js-edit" data-id="${escapeHtml(item.id)}">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
              <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
            </svg>
            <span>Edit</span>
          </button>
          <button type="button" class="btn btn-card btn-card-delete js-delete" data-id="${escapeHtml(item.id)}">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5"/>
            </svg>
            <span>Hapus</span>
          </button>
        </div>
      </article>
    `
      )
      .join('');
  }

  function render() {
    updateStats();
    renderGrid();
  }

  function generateNextId() {
    let maxNum = 0;
    devices.forEach((d) => {
      const match = /^INV-(\d+)$/i.exec(d.id);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `INV-${String(maxNum + 1).padStart(3, '0')}`;
  }

  function openDeviceModal(item = null) {
    setMobileMenuOpen(false);
    formError.hidden = true;
    formError.textContent = '';

    if (item) {
      modalTitle.textContent = `Edit Perangkat (${item.id})`;
      btnSaveModal.textContent = 'Simpan Perubahan';
      fieldId.value = item.id;
      fieldNama.value = item.nama;
      fieldMerk.value = item.merk;
      fieldRak.value = item.rak;
      fieldKategori.value = item.kategori;
      fieldKondisi.value = item.kondisi;
    } else {
      modalTitle.textContent = 'Tambah Perangkat Baru';
      btnSaveModal.textContent = 'Simpan Perangkat';
      deviceForm.reset();
      fieldId.value = '';
      fieldKondisi.value = 'Baik';
    }

    deviceModal.hidden = false;
    setTimeout(() => fieldNama.focus(), 40);
  }

  function closeDeviceModal() {
    deviceModal.hidden = true;
  }

  function openDeleteModal(id) {
    const target = devices.find((d) => d.id === id);
    if (!target) return;
    deleteTargetId = id;
    deleteTargetName.textContent = `${target.nama} (${target.id})`;
    deleteModal.hidden = false;
  }

  function closeDeleteModal() {
    deleteTargetId = null;
    deleteModal.hidden = true;
  }

  function openResetModal() {
    setMobileMenuOpen(false);
    resetModal.hidden = false;
  }

  function closeResetModal() {
    resetModal.hidden = true;
  }

  function handleExport() {
    setMobileMenuOpen(false);
    const blob = new Blob([JSON.stringify(devices, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventaris-lab-tkj.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('File inventaris-lab-tkj.json berhasil diunduh.');
  }

  async function handleReset() {
    closeResetModal();
    try {
      devices = await fetchSeedData();
      saveToStorage();
      searchInput.value = '';
      filterKategori.value = 'all';
      filterKondisi.value = 'all';
      render();
      showToast(`Data berhasil dikembalikan ke ${devices.length} perangkat awal (data.json).`, 'success');
    } catch {
      showToast('Gagal membaca ulang data.json.', 'danger');
    }
  }

  // Theme & Hamburger Listeners
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.dataset.themeValue;
      applyTheme(nextTheme);
      showToast(nextTheme === 'light' ? 'Light Mode aktif.' : 'Cream Mode aktif.');
    });
  });

  btnHamburger.addEventListener('click', () => {
    setMobileMenuOpen(mobileMenu.hidden);
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && !mobileMenu.hidden) {
      setMobileMenuOpen(false);
    }
  });

  // Action Listeners (Desktop & Mobile)
  btnTambah.addEventListener('click', () => openDeviceModal());
  btnTambahMobile.addEventListener('click', () => openDeviceModal());
  btnExport.addEventListener('click', handleExport);
  btnExportMobile.addEventListener('click', handleExport);
  btnReset.addEventListener('click', openResetModal);
  btnResetMobile.addEventListener('click', openResetModal);

  btnCloseReset.addEventListener('click', closeResetModal);
  btnCancelReset.addEventListener('click', closeResetModal);
  btnConfirmReset.addEventListener('click', handleReset);

  resetModal.addEventListener('click', (e) => {
    if (e.target === resetModal) closeResetModal();
  });

  btnCloseModal.addEventListener('click', closeDeviceModal);
  btnCancelModal.addEventListener('click', closeDeviceModal);

  deviceModal.addEventListener('click', (e) => {
    if (e.target === deviceModal) closeDeviceModal();
  });

  btnCloseDelete.addEventListener('click', closeDeleteModal);
  btnCancelDelete.addEventListener('click', closeDeleteModal);

  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!deviceModal.hidden) closeDeviceModal();
      if (!deleteModal.hidden) closeDeleteModal();
      if (!resetModal.hidden) closeResetModal();
      if (!mobileMenu.hidden) setMobileMenuOpen(false);
    }
  });

  deviceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = fieldId.value.trim();
    const nama = fieldNama.value.trim();
    const merk = fieldMerk.value.trim();
    const rak = fieldRak.value.trim();
    const kategori = fieldKategori.value;
    const kondisi = fieldKondisi.value;

    if (!nama || !merk || !rak || !kategori || !kondisi) {
      formError.textContent = 'Semua kolom bertanda (*) wajib diisi.';
      formError.hidden = false;
      return;
    }

    if (id) {
      const idx = devices.findIndex((d) => d.id === id);
      if (idx !== -1) {
        devices[idx] = { id, nama, merk, kategori, rak, kondisi };
        showToast(`Perangkat ${id} berhasil diperbarui.`, 'success');
      }
    } else {
      const newId = generateNextId();
      devices.push({ id: newId, nama, merk, kategori, rak, kondisi });
      searchInput.value = '';
      filterKategori.value = 'all';
      filterKondisi.value = 'all';
      showToast(`Perangkat ${newId} berhasil ditambahkan.`, 'success');
    }

    saveToStorage();
    closeDeviceModal();
    render();
  });

  deviceGrid.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.js-edit');
    if (editBtn) {
      const item = devices.find((d) => d.id === editBtn.dataset.id);
      if (item) openDeviceModal(item);
      return;
    }

    const delBtn = e.target.closest('.js-delete');
    if (delBtn) {
      openDeleteModal(delBtn.dataset.id);
    }
  });

  btnCloseToast.addEventListener('click', hideToast);

  btnConfirmDelete.addEventListener('click', () => {
    if (!deleteTargetId) return;
    const deleted = devices.find((d) => d.id === deleteTargetId);
    const label = deleted ? `${deleted.nama} (${deleted.id})` : deleteTargetId;
    devices = devices.filter((d) => d.id !== deleteTargetId);
    saveToStorage();
    showToast(`Perangkat "${label}" telah dihapus dari daftar inventaris.`, 'danger');
    closeDeleteModal();
    render();
  });

  searchInput.addEventListener('input', renderGrid);
  filterKategori.addEventListener('change', renderGrid);
  filterKondisi.addEventListener('change', renderGrid);

  btnClearFilter.addEventListener('click', () => {
    searchInput.value = '';
    filterKategori.value = 'all';
    filterKondisi.value = 'all';
    renderGrid();
  });

  function runLoaderSequence() {
    if (!pageLoader) return Promise.resolve();
    const duration = 1900;
    const start = performance.now();

    return new Promise((resolve) => {
      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        // Smooth ease-out cubic curve
        const eased = 1 - Math.pow(1 - progress, 3);
        const pct = Math.round(eased * 100);

        if (loaderPercent) loaderPercent.textContent = `${pct}%`;
        if (loaderBarFill) loaderBarFill.style.width = `${pct}%`;

        if (loaderStatus) {
          if (pct < 35) {
            loaderStatus.textContent = 'Menghubungkan ke sistem lab...';
          } else if (pct < 72) {
            loaderStatus.textContent = 'Memuat data perangkat dari data.json...';
          } else if (pct < 96) {
            loaderStatus.textContent = 'Menyiapkan statistik & tampilan...';
          } else {
            loaderStatus.textContent = 'Siap digunakan!';
          }
        }

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          setTimeout(resolve, 180);
        }
      }

      requestAnimationFrame(tick);
    });
  }

  initTheme();
  Promise.all([initData(), runLoaderSequence()]).finally(() => {
    if (pageLoader) {
      pageLoader.classList.add('is-loaded');
    }
  });
})();
