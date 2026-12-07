// ==========================================
// NetTrack - Aplikasi Pengelolaan Operasional ISP
// File: script.js
// ==========================================

// ===== KONFIGURASI & DATA STORAGE =====
const STORAGE_KEYS = {
  PELANGGAN: 'nettrack_pelanggan',
  TEKNISI: 'nettrack_teknisi',
  INSTALASI: 'nettrack_instalasi',
  MAINTENANCE: 'nettrack_maintenance',
  PAKET: 'nettrack_paket',
  PROSPEK: 'nettrack_prospek',
  INVENTORY: 'nettrack_inventory',
  BARANG_MASUK: 'nettrack_barang_masuk',
  BARANG_KELUAR: 'nettrack_barang_keluar',
  STOK_HISTORY: 'nettrack_stok_history',
  TAGIHAN: 'nettrack_tagihan',
  PEMBAYARAN: 'nettrack_pembayaran',
  INVOICE: 'nettrack_invoice',
  USERS: 'nettrack_users',
  SETTINGS: 'nettrack_settings',
  CURRENT_USER: 'nettrack_current_user',
  INITIALIZED: 'nettrack_initialized_v3'
};

// ===== ROLE DEFINITIONS (Simplified to 3 core roles) =====
const ROLES = {
  master: {
    name: 'Master Admin',
    menus: ['dashboard','pelanggan','paket','prospek','instalasi','maintenance','sla','inventory','barang-masuk','barang-keluar','stok-history','laporan','users','settings']
  },
  cs: {
    name: 'Admin Customer Service',
    menus: ['dashboard','pelanggan','paket','instalasi','maintenance','sla','laporan']
  },
  teknisi: {
    name: 'Teknisi',
    menus: ['dashboard','instalasi','maintenance','sla','inventory','barang-masuk','barang-keluar','stok-history','laporan']
  }
};

// Credentials mapping (username -> {password, role})
const CREDENTIALS = {
  master: { password: 'master123', role: 'master' },
  cs: { password: 'cs123', role: 'cs' },
  teknisi: { password: 'teknisi123', role: 'teknisi' }
};

// ===== APLIKASI UTAMA =====
const app = {
  data: {
    pelanggan: [],
    teknisi: [],
    instalasi: [],
    maintenance: [],
    paket: [],
    prospek: [],
    inventory: [],
    barangMasuk: [],
    barangKeluar: [],
    stokHistory: [],
    tagihan: [],
    pembayaran: [],
    invoice: [],
    users: []
  },
  currentUser: null,
  currentMaintenanceId: null,

  init() {
    this.loadData();
    this.checkLogin();
    this.setupEventListeners();
    this.setupNavigation();
    this.renderAll();
    console.log('NetTrack siap digunakan!');
  },

  checkLogin() {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (saved) {
      this.currentUser = JSON.parse(saved);
      this.showApp();
      this.applyRoleMenu();
      this.updateUserInfo();
      this.switchView('dashboard');
    } else {
      this.showLogin();
    }
  },

  showLogin() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
  },

  showApp() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'flex';
  },

  login(username, password) {
    const cred = CREDENTIALS[username];
    if (!cred || cred.password !== password) {
      this.showToast('Username atau password salah', 'error');
      return false;
    }
    this.currentUser = { username: username, role: cred.role, name: ROLES[cred.role].name };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));
    this.showApp();
    this.applyRoleMenu();
    this.updateUserInfo();
    this.switchView('dashboard');
    this.showToast('Selamat datang, ' + this.currentUser.name + '!', 'success');
    return true;
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.showLogin();
    this.showToast('Berhasil keluar dari sistem', 'success');
  },

  updateUserInfo() {
    if (!this.currentUser) return;
    document.getElementById('userName').textContent = this.currentUser.name;
    document.getElementById('userRole').textContent = this.currentUser.name;
    document.getElementById('userAvatar').textContent = this.currentUser.name.charAt(0);
  },

  applyRoleMenu() {
    if (!this.currentUser) return;
    const roleConfig = ROLES[this.currentUser.role];
    const allowedMenus = roleConfig.menus;

    document.querySelectorAll('.nav-section').forEach(section => {
      section.style.display = 'none';
    });

    allowedMenus.forEach(viewName => {
      const navItem = document.querySelector(`.nav-item[data-view="${viewName}"]`);
      if (navItem) {
        const section = navItem.closest('.nav-section');
        if (section) section.style.display = 'block';
      }
    });
  },

  hasPermission(viewName) {
    if (!this.currentUser) return false;
    if (this.currentUser.role === 'master') return true;
    return ROLES[this.currentUser.role].menus.includes(viewName);
  },

  // ===== LOAD & SAVE DATA =====
  loadData() {
    const load = (key, dataKey) => {
      const raw = localStorage.getItem(key);
      this.data[dataKey] = raw ? JSON.parse(raw) : [];
    };

    load(STORAGE_KEYS.PELANGGAN, 'pelanggan');
    load(STORAGE_KEYS.TEKNISI, 'teknisi');
    load(STORAGE_KEYS.INSTALASI, 'instalasi');
    load(STORAGE_KEYS.MAINTENANCE, 'maintenance');
    load(STORAGE_KEYS.PAKET, 'paket');
    load(STORAGE_KEYS.PROSPEK, 'prospek');
    load(STORAGE_KEYS.INVENTORY, 'inventory');
    load(STORAGE_KEYS.BARANG_MASUK, 'barangMasuk');
    load(STORAGE_KEYS.BARANG_KELUAR, 'barangKeluar');
    load(STORAGE_KEYS.STOK_HISTORY, 'stokHistory');
    load(STORAGE_KEYS.TAGIHAN, 'tagihan');
    load(STORAGE_KEYS.PEMBAYARAN, 'pembayaran');
    load(STORAGE_KEYS.INVOICE, 'invoice');
    load(STORAGE_KEYS.USERS, 'users');

    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
      this.initializeDemoData();
    }
  },

  saveData() {
    const save = (key, dataKey) => {
      localStorage.setItem(key, JSON.stringify(this.data[dataKey]));
    };

    save(STORAGE_KEYS.PELANGGAN, 'pelanggan');
    save(STORAGE_KEYS.TEKNISI, 'teknisi');
    save(STORAGE_KEYS.INSTALASI, 'instalasi');
    save(STORAGE_KEYS.MAINTENANCE, 'maintenance');
    save(STORAGE_KEYS.PAKET, 'paket');
    save(STORAGE_KEYS.PROSPEK, 'prospek');
    save(STORAGE_KEYS.INVENTORY, 'inventory');
    save(STORAGE_KEYS.BARANG_MASUK, 'barangMasuk');
    save(STORAGE_KEYS.BARANG_KELUAR, 'barangKeluar');
    save(STORAGE_KEYS.STOK_HISTORY, 'stokHistory');
    save(STORAGE_KEYS.TAGIHAN, 'tagihan');
    save(STORAGE_KEYS.PEMBAYARAN, 'pembayaran');
    save(STORAGE_KEYS.INVOICE, 'invoice');
    save(STORAGE_KEYS.USERS, 'users');
  },

  // ===== ID GENERATORS =====
  generateId(prefix) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return prefix + '-' + timestamp + random;
  },

  // ===== NAVIGATION =====
  setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.dataset.view;
        if (view && this.hasPermission(view)) {
          this.switchView(view);
        } else if (view && !this.hasPermission(view)) {
          this.showToast('Anda tidak memiliki akses ke menu ini', 'error');
        }
      });
    });
  },

  switchView(viewName) {
    if (!this.hasPermission(viewName)) {
      this.showToast('Anda tidak memiliki akses ke halaman ini', 'error');
      return;
    }

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const view = document.getElementById('view-' + viewName);
    if (view) view.classList.add('active');

    const navItem = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (navItem) navItem.classList.add('active');

    const titles = {
      dashboard: 'Dashboard',
      pelanggan: 'Data Pelanggan',
      paket: 'Paket Internet',
      prospek: 'Prospek Penjualan',
      instalasi: 'Data Instalasi',
      maintenance: 'Pemeliharaan',
      sla: 'SLA Management',
      inventory: 'Data Barang',
      'barang-masuk': 'Barang Masuk',
      'barang-keluar': 'Barang Keluar',
      'stok-history': 'Riwayat Stok',
      laporan: 'Laporan',
      users: 'Pengguna dan Hak Akses',
      settings: 'Pengaturan Aplikasi'
    };

    const titleEl = document.getElementById('pageTitle');
    const subtitleEl = document.getElementById('pageSubtitle');
    if (titleEl) titleEl.textContent = titles[viewName] || 'Dashboard';
    if (subtitleEl) subtitleEl.textContent = titles[viewName] || 'Ringkasan sistem';

    this.renderAll();
  },

  // ===== RENDER ALL =====
  renderAll() {
    if (!this.currentUser) return;
    this.renderDashboard();
    this.renderPelanggan();
    this.renderTeknisi();
    this.renderPaket();
    this.renderProspek();
    this.renderInstalasi();
    this.renderMaintenance();
    this.renderSLA();
    this.renderTagihan();
    this.renderPembayaran();
    this.renderInventory();
    this.renderBarangMasuk();
    this.renderBarangKeluar();
    this.renderStokHistory();
    this.renderLaporan();
    this.renderUsers();
  },

  // ===== TOAST NOTIFICATIONS =====
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(40px)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  // ===== MODAL =====
  openModal(type, data = null) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-form-content');

    overlay.classList.add('active');
    content.innerHTML = '';
    title.textContent = data ? 'Edit Data' : 'Tambah Data';

    let fields = [];
    switch(type) {
      case 'pelanggan':
        fields = [
          { name: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
          { name: 'noHp', label: 'Nomor HP', type: 'text', required: true },
          { name: 'alamat', label: 'Alamat', type: 'textarea', required: true },
          { name: 'paket', label: 'Paket Internet', type: 'select', options: this.data.paket.map(p => p.nama) || ['Fiber 10Mbps', 'Fiber 20Mbps', 'Fiber 50Mbps'], required: false },
          { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Tidak Aktif', 'Menunggu'], required: true }
        ];
        break;
      case 'teknisi':
        fields = [
          { name: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
          { name: 'noHp', label: 'Nomor HP', type: 'text', required: true },
          { name: 'alamat', label: 'Alamat', type: 'textarea', required: false },
          { name: 'status', label: 'Status', type: 'select', options: ['Tersedia', 'Sibuk', 'Cuti'], required: true }
        ];
        break;
      case 'instalasi':
        fields = [
          { name: 'pelangganId', label: 'Pelanggan', type: 'select', options: this.data.pelanggan.map(p => p.id + ' - ' + p.nama), required: true },
          { name: 'teknisiId', label: 'Teknisi', type: 'select', options: this.data.teknisi.map(t => t.id + ' - ' + t.nama), required: true },
          { name: 'tanggal', label: 'Tanggal Pemasangan', type: 'date', required: true },
          { name: 'alamat', label: 'Alamat Pemasangan', type: 'text', required: true },
          { name: 'status', label: 'Status', type: 'select', options: ['Menunggu', 'Diproses', 'Selesai'], required: true },
          { name: 'catatan', label: 'Catatan', type: 'textarea', required: false }
        ];
        break;
      case 'maintenance':
        fields = [
          { name: 'pelangganId', label: 'Pelanggan', type: 'select', options: this.data.pelanggan.map(p => p.id + ' - ' + p.nama), required: true },
          { name: 'teknisiId', label: 'Teknisi', type: 'select', options: this.data.teknisi.map(t => t.id + ' - ' + t.nama), required: true },
          { name: 'tanggal', label: 'Tanggal Laporan', type: 'date', required: true },
          { name: 'jenisGangguan', label: 'Jenis Gangguan', type: 'select', options: ['Internet Tidak Bisa', 'Lampu LOS', 'WiFi Lambat', 'Koneksi Terputus', 'Kabel Fiber Putus', 'Modem Rusak', 'Lainnya'], required: true },
          { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', required: true },
          { name: 'prioritas', label: 'Prioritas', type: 'select', options: ['Rendah', 'Sedang', 'Tinggi'], required: true },
          { name: 'jadwal', label: 'Jadwal Penanganan', type: 'datetime-local', required: false },
          { name: 'status', label: 'Status', type: 'select', options: ['Menunggu', 'Dijadwalkan', 'Sedang Diproses', 'Selesai'], required: true }
        ];
        break;
      case 'paket':
        fields = [
          { name: 'nama', label: 'Nama Paket', type: 'text', required: true },
          { name: 'kecepatan', label: 'Kecepatan', type: 'text', required: true },
          { name: 'harga', label: 'Harga (Rp)', type: 'number', required: true },
          { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', required: false },
          { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Non-Aktif'], required: true }
        ];
        break;
      case 'prospek':
        fields = [
          { name: 'nama', label: 'Nama Calon Pelanggan', type: 'text', required: true },
          { name: 'noWa', label: 'Nomor WhatsApp', type: 'text', required: true },
          { name: 'alamat', label: 'Alamat', type: 'textarea', required: true },
          { name: 'paket', label: 'Paket yang Diminati', type: 'select', options: this.data.paket.map(p => p.nama) || ['Fiber 10Mbps', 'Fiber 20Mbps', 'Fiber 50Mbps'], required: false },
          { name: 'salesName', label: 'Nama Sales', type: 'text', required: true },
          { name: 'catatan', label: 'Catatan', type: 'textarea', required: false },
          { name: 'status', label: 'Status', type: 'select', options: ['Prospek Baru', 'Dihubungi', 'Tertarik', 'Menunggu Konfirmasi', 'Berhasil', 'Gagal'], required: true }
        ];
        break;
      case 'inventory':
        fields = [
          { name: 'kode', label: 'Kode Barang', type: 'text', required: true },
          { name: 'nama', label: 'Nama Barang', type: 'text', required: true },
          { name: 'kategori', label: 'Kategori', type: 'select', options: ['ONU/ONT', 'Router', 'Kabel Fiber', 'Patch Cord', 'Splitter', 'Konektor', 'ODP', 'Peralatan'], required: true },
          { name: 'merek', label: 'Merek', type: 'text', required: false },
          { name: 'stok', label: 'Jumlah Stok', type: 'number', required: true },
          { name: 'satuan', label: 'Satuan', type: 'select', options: ['Pcs', 'Unit', 'Box', 'Meter', 'Roll'], required: true },
          { name: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Rusak', 'Dalam Perbaikan'], required: true },
          { name: 'lokasi', label: 'Lokasi', type: 'text', required: false },
          { name: 'stokMinimum', label: 'Stok Minimum', type: 'number', required: true }
        ];
        break;
      case 'barang-masuk':
        fields = [
          { name: 'inventoryId', label: 'Barang', type: 'select', options: this.data.inventory.map(i => i.id + ' - ' + i.nama), required: true },
          { name: 'jumlah', label: 'Jumlah', type: 'number', required: true },
          { name: 'tanggal', label: 'Tanggal', type: 'date', required: true },
          { name: 'supplier', label: 'Supplier', type: 'text', required: false },
          { name: 'keterangan', label: 'Keterangan', type: 'text', required: false }
        ];
        break;
      case 'barang-keluar':
        fields = [
          { name: 'inventoryId', label: 'Barang', type: 'select', options: this.data.inventory.map(i => i.id + ' - ' + i.nama), required: true },
          { name: 'jumlah', label: 'Jumlah', type: 'number', required: true },
          { name: 'tanggal', label: 'Tanggal', type: 'date', required: true },
          { name: 'pekerjaan', label: 'Pekerjaan', type: 'select', options: ['Instalasi', 'Pemeliharaan', 'Lainnya'], required: true },
          { name: 'teknisiId', label: 'Teknisi', type: 'select', options: this.data.teknisi.map(t => t.id + ' - ' + t.nama), required: false }
        ];
        break;
      case 'tagihan':
        fields = [
          { name: 'pelangganId', label: 'Pelanggan', type: 'select', options: this.data.pelanggan.map(p => p.id + ' - ' + p.nama), required: true },
          { name: 'paket', label: 'Paket', type: 'select', options: this.data.paket.map(p => p.nama), required: true },
          { name: 'periode', label: 'Periode', type: 'month', required: true },
          { name: 'jatuhTempo', label: 'Jatuh Tempo', type: 'date', required: true },
          { name: 'total', label: 'Total (Rp)', type: 'number', required: true },
          { name: 'status', label: 'Status', type: 'select', options: ['Belum Dibayar', 'Lunas', 'Terlambat', 'Dibatalkan'], required: true }
        ];
        break;
      case 'pembayaran':
        fields = [
          { name: 'tagihanId', label: 'Tagihan', type: 'select', options: this.data.tagihan.map(t => t.id + ' - ' + (this.data.pelanggan.find(p => p.id === t.pelangganId)?.nama || '')), required: true },
          { name: 'tanggal', label: 'Tanggal Pembayaran', type: 'date', required: true },
          { name: 'metode', label: 'Metode', type: 'select', options: ['Tunai', 'Transfer Bank', 'E-Wallet', 'Virtual Account'], required: true },
          { name: 'jumlah', label: 'Jumlah (Rp)', type: 'number', required: true },
          { name: 'status', label: 'Status', type: 'select', options: ['Menunggu Verifikasi', 'Terverifikasi', 'Ditolak'], required: true }
        ];
        break;
      case 'user':
        fields = [
          { name: 'username', label: 'Username', type: 'text', required: true },
          { name: 'password', label: 'Password', type: 'password', required: true },
          { name: 'role', label: 'Role', type: 'select', options: ['master', 'cs', 'teknisi'], required: true }
        ];
        break;
    }

    fields.forEach(field => {
      const div = document.createElement('div');
      div.className = 'form-group';
      div.innerHTML = `<label>${field.label}${field.required ? '<span class="required">*</span>' : ''}</label>`;

      if (field.type === 'textarea') {
        div.innerHTML += `<textarea name="${field.name}" rows="3" ${field.required ? 'required' : ''}></textarea>`;
      } else if (field.type === 'select') {
        const options = field.options.map(o => `<option value="${o}">${o}</option>`).join('');
        div.innerHTML += `<select name="${field.name}" ${field.required ? 'required' : ''}>${options}</select>`;
      } else {
        div.innerHTML += `<input type="${field.type}" name="${field.name}" ${field.required ? 'required' : ''}>`;
      }

      content.appendChild(div);
    });

    this.currentFormType = type;
    this.currentEditId = data ? data.id : null;

    if (data) {
      fields.forEach(field => {
        const input = content.querySelector(`[name="${field.name}"]`);
        if (input && data[field.name] !== undefined) {
          input.value = data[field.name];
        }
      });
    }
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    this.currentFormType = null;
    this.currentEditId = null;
  },

  // ===== EVENT LISTENERS =====
  setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value.trim();
      if (username && password) {
        this.login(username, password);
      }
    });

    // Demo account click
    document.querySelectorAll('.demo-card').forEach(card => {
      card.addEventListener('click', () => {
        const username = card.dataset.username;
        const password = card.dataset.password;
        document.getElementById('loginUsername').value = username;
        document.getElementById('loginPassword').value = password;
        document.getElementById('loginForm').dispatchEvent(new Event('submit'));
      });
    });

    document.getElementById('modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleFormSubmit();
    });

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
  },

  handleFormSubmit() {
    const formData = new FormData(document.getElementById('modal-form'));
    const data = {};
    formData.forEach((value, key) => { data[key] = value; });

    switch(this.currentFormType) {
      case 'pelanggan': this.savePelanggan(data); break;
      case 'teknisi': this.saveTeknisi(data); break;
      case 'instalasi': this.saveInstalasi(data); break;
      case 'maintenance': this.saveMaintenance(data); break;
      case 'paket': this.savePaket(data); break;
      case 'prospek': this.saveProspek(data); break;
      case 'inventory': this.saveInventory(data); break;
      case 'barang-masuk': this.saveBarangMasuk(data); break;
      case 'barang-keluar': this.saveBarangKeluar(data); break;
      case 'tagihan': this.saveTagihan(data); break;
      case 'pembayaran': this.savePembayaran(data); break;
      case 'user': this.saveUser(data); break;
    }
  },

  // ===== SAVE FUNCTIONS =====
  savePelanggan(data) {
    if (this.currentEditId) {
      const idx = this.data.pelanggan.findIndex(p => p.id === this.currentEditId);
      if (idx !== -1) {
        this.data.pelanggan[idx] = { ...this.data.pelanggan[idx], ...data };
        this.showToast('Data pelanggan berhasil diperbarui', 'success');
      }
    } else {
      this.data.pelanggan.push({
        id: this.generateId('P'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Pelanggan berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderPelanggan();
    this.renderDashboard();
  },

  saveTeknisi(data) {
    if (this.currentEditId) {
      const idx = this.data.teknisi.findIndex(t => t.id === this.currentEditId);
      if (idx !== -1) {
        this.data.teknisi[idx] = { ...this.data.teknisi[idx], ...data };
        this.showToast('Data teknisi berhasil diperbarui', 'success');
      }
    } else {
      this.data.teknisi.push({
        id: this.generateId('T'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Teknisi berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderTeknisi();
    this.renderDashboard();
  },

  saveInstalasi(data) {
    if (this.currentEditId) {
      const idx = this.data.instalasi.findIndex(i => i.id === this.currentEditId);
      if (idx !== -1) {
        this.data.instalasi[idx] = { ...this.data.instalasi[idx], ...data };
        this.showToast('Data instalasi berhasil diperbarui', 'success');
      }
    } else {
      this.data.instalasi.push({
        id: this.generateId('I'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Instalasi berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderInstalasi();
    this.renderDashboard();
  },

  saveMaintenance(data) {
    if (this.currentEditId) {
      const idx = this.data.maintenance.findIndex(m => m.id === this.currentEditId);
      if (idx !== -1) {
        this.data.maintenance[idx] = { ...this.data.maintenance[idx], ...data };
        this.showToast('Data pemeliharaan berhasil diperbarui', 'success');
      }
    } else {
      this.data.maintenance.push({
        id: this.generateId('M'), ...data,
        diagnosis: '', penyebab: '', tindakan: '', catatanTeknisi: '', tanggalSelesai: '',
        createdAt: new Date().toISOString()
      });
      this.showToast('Laporan pemeliharaan berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderMaintenance();
    this.renderDashboard();
  },

  savePaket(data) {
    if (this.currentEditId) {
      const idx = this.data.paket.findIndex(p => p.id === this.currentEditId);
      if (idx !== -1) {
        this.data.paket[idx] = { ...this.data.paket[idx], ...data };
        this.showToast('Paket berhasil diperbarui', 'success');
      }
    } else {
      this.data.paket.push({ id: this.generateId('PK'), ...data, createdAt: new Date().toISOString() });
      this.showToast('Paket berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderPaket();
  },

  saveProspek(data) {
    if (this.currentEditId) {
      const idx = this.data.prospek.findIndex(p => p.id === this.currentEditId);
      if (idx !== -1) {
        this.data.prospek[idx] = { ...this.data.prospek[idx], ...data };
        this.showToast('Prospek berhasil diperbarui', 'success');
      }
    } else {
      this.data.prospek.push({ id: this.generateId('PR'), ...data, createdAt: new Date().toISOString() });
      this.showToast('Prospek berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderProspek();
  },

  saveInventory(data) {
    if (this.currentEditId) {
      const idx = this.data.inventory.findIndex(i => i.id === this.currentEditId);
      if (idx !== -1) {
        this.data.inventory[idx] = { ...this.data.inventory[idx], ...data };
        this.showToast('Barang berhasil diperbarui', 'success');
      }
    } else {
      this.data.inventory.push({ id: this.generateId('BR'), ...data, createdAt: new Date().toISOString() });
      this.showToast('Barang berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderInventory();
  },

  saveBarangMasuk(data) {
    if (!this.currentEditId) {
      let inventoryId = data.inventoryId;
      if (inventoryId && inventoryId.includes(' - ')) {
        inventoryId = inventoryId.split(' - ')[0];
      }
      const barang = this.data.inventory.find(i => i.id === inventoryId);
      if (barang) {
        barang.stok = (parseInt(barang.stok) || 0) + (parseInt(data.jumlah) || 0);
      }
      this.data.barangMasuk.push({
        id: this.generateId('BM'), inventoryId, jumlah: parseInt(data.jumlah) || 0,
        tanggal: data.tanggal, supplier: data.supplier, keterangan: data.keterangan,
        createdAt: new Date().toISOString()
      });
      this.data.stokHistory.push({
        id: this.generateId('SH'), barangId: inventoryId,
        barangNama: barang?.nama || '', jenis: 'Masuk',
        jumlah: parseInt(data.jumlah) || 0, tanggal: data.tanggal,
        keterangan: data.supplier || data.keterangan || 'Barang masuk',
        createdAt: new Date().toISOString()
      });
      this.saveData();
      this.closeModal();
      this.renderBarangMasuk();
      this.renderInventory();
      this.renderStokHistory();
      this.showToast('Barang masuk berhasil dicatat', 'success');
    }
  },

  saveBarangKeluar(data) {
    if (!this.currentEditId) {
      let inventoryId = data.inventoryId;
      if (inventoryId && inventoryId.includes(' - ')) {
        inventoryId = inventoryId.split(' - ')[0];
      }
      const barang = this.data.inventory.find(i => i.id === inventoryId);
      if (barang) {
        const stokSekarang = parseInt(barang.stok) || 0;
        const jumlahKeluar = parseInt(data.jumlah) || 0;
        if (stokSekarang < jumlahKeluar) {
          this.showToast('Stok tidak mencukupi! Stok tersedia: ' + stokSekarang, 'error');
          return;
        }
        barang.stok = stokSekarang - jumlahKeluar;
      }
      this.data.barangKeluar.push({
        id: this.generateId('BK'), inventoryId, jumlah: parseInt(data.jumlah) || 0,
        tanggal: data.tanggal, pekerjaan: data.pekerjaan, teknisiId: data.teknisiId,
        createdAt: new Date().toISOString()
      });
      this.data.stokHistory.push({
        id: this.generateId('SH'), barangId: inventoryId,
        barangNama: barang?.nama || '', jenis: 'Keluar',
        jumlah: parseInt(data.jumlah) || 0, tanggal: data.tanggal,
        keterangan: data.pekerjaan || 'Barang keluar',
        createdAt: new Date().toISOString()
      });
      this.saveData();
      this.closeModal();
      this.renderBarangKeluar();
      this.renderInventory();
      this.renderStokHistory();
      this.showToast('Barang keluar berhasil dicatat', 'success');
    }
  },

  saveTagihan(data) {
    if (this.currentEditId) {
      const idx = this.data.tagihan.findIndex(t => t.id === this.currentEditId);
      if (idx !== -1) {
        this.data.tagihan[idx] = { ...this.data.tagihan[idx], ...data };
        this.showToast('Tagihan berhasil diperbarui', 'success');
      }
    } else {
      this.data.tagihan.push({
        id: this.generateId('TG'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Tagihan berhasil dibuat', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderTagihan();
    this.renderDashboard();
  },

  savePembayaran(data) {
    if (this.currentEditId) {
      const idx = this.data.pembayaran.findIndex(p => p.id === this.currentEditId);
      if (idx !== -1) {
        this.data.pembayaran[idx] = { ...this.data.pembayaran[idx], ...data };
        this.showToast('Pembayaran berhasil diperbarui', 'success');
      }
    } else {
      this.data.pembayaran.push({
        id: this.generateId('BY'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Pembayaran berhasil dicatat', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderPembayaran();
    this.renderDashboard();
  },

  saveUser(data) {
    if (this.currentEditId) {
      const idx = this.data.users.findIndex(u => u.id === this.currentEditId);
      if (idx !== -1) {
        this.data.users[idx] = { ...this.data.users[idx], ...data };
        this.showToast('Pengguna berhasil diperbarui', 'success');
      }
    } else {
      this.data.users.push({
        id: this.generateId('US'), ...data,
        createdAt: new Date().toISOString()
      });
      this.showToast('Pengguna berhasil ditambahkan', 'success');
    }
    this.saveData();
    this.closeModal();
    this.renderUsers();
  },

  // ===== DELETE =====
  deleteItem(type, id) {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    const idx = this.data[type].findIndex(item => item.id === id);
    if (idx !== -1) {
      this.data[type].splice(idx, 1);
      this.saveData();
      this.renderAll();
      this.showToast('Data berhasil dihapus', 'success');
    }
  },

  // ===== HELPERS =====
  getCustomerName(id) {
    const c = this.data.pelanggan.find(p => p.id === id);
    return c ? c.nama : 'Tidak Diketahui';
  },

  getTechnicianName(id) {
    const t = this.data.teknisi.find(t => t.id === id);
    return t ? t.nama : 'Tidak Diketahui';
  },

  getBadgeClass(value, type) {
    const map = {
      status: {
        'Menunggu': 'badge-menunggu', 'Diproses': 'badge-diproses', 'Selesai': 'badge-selesai',
        'Dijadwalkan': 'badge-dijadwalkan', 'Sedang Diproses': 'badge-sedang-diproses',
        'Aktif': 'badge-selesai', 'Tidak Aktif': 'badge-dibatalkan', 'Menunggu Konfirmasi': 'badge-menunggu-konfirmasi',
        'Dihubungi': 'badge-dihubungi', 'Prospek Baru': 'badge-prospek', 'Tertarik': 'badge-tertarik',
        'Berhasil': 'badge-berhasil', 'Gagal': 'badge-gagal', 'Tersedia': 'badge-selesai',
        'Sibuk': 'badge-sedang', 'Cuti': 'badge-dibatalkan',
        'Belum Dibayar': 'badge-belum', 'Menunggu Verifikasi': 'badge-menunggu-verifikasi',
        'Lunas': 'badge-lunas', 'Terlambat': 'badge-terlambat', 'Dibatalkan': 'badge-dibatalkan',
        'Baik': 'badge-selesai', 'Rusak': 'badge-terlambat'
      },
      priority: {
        'Rendah': 'badge-rendah', 'Sedang': 'badge-sedang', 'Tinggi': 'badge-tinggi'
      }
    };
    if (type === 'priority') return map.priority[value] || 'badge-sedang';
    return map.status[value] || 'badge-sedang';
  },

  getIconPath(icon) {
    const icons = {
      users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      dollar: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
      alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>',
      tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
      package: '<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>'
    };
    return icons[icon] || icons.file;
  },

  // ===== INITIALIZE DEMO DATA =====
  initializeDemoData() {
    this.data.pelanggan = [
      { id: 'P-DEMO1', nama: 'Andi Wijaya', noHp: '081234567890', alamat: 'Jl. Merdeka No. 1, Jakarta', paket: 'Fiber 20Mbps', status: 'Aktif', createdAt: new Date().toISOString() },
      { id: 'P-DEMO2', nama: 'Budi Santoso', noHp: '085678901234', alamat: 'Jl. Sudirman No. 5, Jakarta', paket: 'Fiber 10Mbps', status: 'Aktif', createdAt: new Date().toISOString() },
      { id: 'P-DEMO3', nama: 'Citra Dewi', noHp: '087712345678', alamat: 'Jl. Gatot Subroto No. 10, Jakarta', paket: 'Fiber 50Mbps', status: 'Aktif', createdAt: new Date().toISOString() },
      { id: 'P-DEMO4', nama: 'Doni Pratama', noHp: '089912345678', alamat: 'Jl. Thamrin No. 3, Jakarta', paket: 'Fiber 20Mbps', status: 'Menunggu', createdAt: new Date().toISOString() }
    ];

    this.data.teknisi = [
      { id: 'T-DEMO1', nama: 'Eko Prasetyo', noHp: '081345678901', alamat: 'Jakarta Barat', status: 'Tersedia', createdAt: new Date().toISOString() },
      { id: 'T-DEMO2', nama: 'Fajar Nugroho', noHp: '082134567890', alamat: 'Jakarta Selatan', status: 'Tersedia', createdAt: new Date().toISOString() },
      { id: 'T-DEMO3', nama: 'Gilang Ramadhan', noHp: '083145678901', alamat: 'Jakarta Timur', status: 'Sibuk', createdAt: new Date().toISOString() }
    ];

    this.data.instalasi = [
      { id: 'I-DEMO1', pelangganId: 'P-DEMO1', teknisiId: 'T-DEMO1', tanggal: '2026-11-01', alamat: 'Jl. Merdeka No. 1, Jakarta', status: 'Selesai', catatan: 'Instalasi berjalan lancar', createdAt: new Date().toISOString() },
      { id: 'I-DEMO2', pelangganId: 'P-DEMO2', teknisiId: 'T-DEMO2', tanggal: '2026-11-03', alamat: 'Jl. Sudirman No. 5, Jakarta', status: 'Diproses', catatan: '', createdAt: new Date().toISOString() },
      { id: 'I-DEMO3', pelangganId: 'P-DEMO3', teknisiId: 'T-DEMO3', tanggal: '2026-11-05', alamat: 'Jl. Gatot Subroto No. 10, Jakarta', status: 'Menunggu', catatan: '', createdAt: new Date().toISOString() },
      { id: 'I-DEMO4', pelangganId: 'P-DEMO4', teknisiId: 'T-DEMO1', tanggal: '2026-11-07', alamat: 'Jl. Thamrin No. 3, Jakarta', status: 'Menunggu', catatan: '', createdAt: new Date().toISOString() }
    ];

    this.data.maintenance = [
      { id: 'M-DEMO1', pelangganId: 'P-DEMO1', teknisiId: 'T-DEMO1', tanggal: '2026-11-02', jenisGangguan: 'WiFi Lambat', deskripsi: 'Kecepatan internet menurun drastis', prioritas: 'Sedang', jadwal: '2026-11-02T10:00', status: 'Selesai', diagnosis: 'Router overheating', penyebab: 'Router terlalu panas', tindakan: 'Membersihkan debu dan merestart router', catatanTeknisi: 'Selesai', tanggalSelesai: '2026-11-02', createdAt: new Date().toISOString() },
      { id: 'M-DEMO2', pelangganId: 'P-DEMO2', teknisiId: 'T-DEMO2', tanggal: '2026-11-04', jenisGangguan: 'Internet Tidak Bisa', deskripsi: 'Tidak ada koneksi sama sekali', prioritas: 'Tinggi', jadwal: '2026-11-04T08:00', status: 'Sedang Diproses', diagnosis: '', penyebab: '', tindakan: '', catatanTeknisi: '', tanggalSelesai: '', createdAt: new Date().toISOString() },
      { id: 'M-DEMO3', pelangganId: 'P-DEMO3', teknisiId: 'T-DEMO3', tanggal: '2026-11-06', jenisGangguan: 'Lampu LOS', deskripsi: 'Lampu merah pada modem', prioritas: 'Tinggi', jadwal: '', status: 'Menunggu', diagnosis: '', penyebab: '', tindakan: '', catatanTeknisi: '', tanggalSelesai: '', createdAt: new Date().toISOString() },
      { id: 'M-DEMO4', pelangganId: 'P-DEMO4', teknisiId: 'T-DEMO1', tanggal: '2026-11-08', jenisGangguan: 'Koneksi Terputus', deskripsi: 'Putus setiap 5 menit', prioritas: 'Rendah', jadwal: '2026-11-09T14:00', status: 'Dijadwalkan', diagnosis: '', penyebab: '', tindakan: '', catatanTeknisi: '', tanggalSelesai: '', createdAt: new Date().toISOString() }
    ];

    this.data.paket = [
      { id: 'PK-DEMO1', nama: 'Fiber 10Mbps', kecepatan: '10 Mbps', harga: 150000, deskripsi: 'Paket hemat untuk browsing', status: 'Aktif', createdAt: new Date().toISOString() },
      { id: 'PK-DEMO2', nama: 'Fiber 20Mbps', kecepatan: '20 Mbps', harga: 250000, deskripsi: 'Paket standar untuk keluarga', status: 'Aktif', createdAt: new Date().toISOString() },
      { id: 'PK-DEMO3', nama: 'Fiber 50Mbps', kecepatan: '50 Mbps', harga: 400000, deskripsi: 'Paket premium untuk gaming', status: 'Aktif', createdAt: new Date().toISOString() }
    ];

    this.data.prospek = [
      { id: 'PR-DEMO1', nama: 'Rina Susanti', noWa: '081234567891', alamat: 'Jl. Diponegoro No. 7', paket: 'Fiber 20Mbps', salesName: 'master', catatan: 'Tertarik dengan paket premium', status: 'Tertarik', createdAt: new Date().toISOString() },
      { id: 'PR-DEMO2', nama: 'Surya Dharma', noWa: '085678901235', alamat: 'Jl. Ahmad Yani No. 12', paket: 'Fiber 10Mbps', salesName: 'master', catatan: 'Menunggu konfirmasi istri', status: 'Menunggu Konfirmasi', createdAt: new Date().toISOString() }
    ];

    this.data.inventory = [
      { id: 'BR-DEMO1', kode: 'ONU-001', nama: 'ONU Fiber', kategori: 'ONU/ONT', merek: 'Huawei', stok: 15, satuan: 'Pcs', kondisi: 'Baik', lokasi: 'Gudang A', stokMinimum: 5, createdAt: new Date().toISOString() },
      { id: 'BR-DEMO2', kode: 'RTR-001', nama: 'Router WiFi 6', kategori: 'Router', merek: 'TP-Link', stok: 10, satuan: 'Pcs', kondisi: 'Baik', lokasi: 'Gudang A', stokMinimum: 3, createdAt: new Date().toISOString() },
      { id: 'BR-DEMO3', kode: 'KBL-001', nama: 'Kabel Fiber Optik', kategori: 'Kabel Fiber', merek: 'Corning', stok: 3, satuan: 'Roll', kondisi: 'Baik', lokasi: 'Gudang B', stokMinimum: 5, createdAt: new Date().toISOString() },
      { id: 'BR-DEMO4', kode: 'SPL-001', nama: 'Splitter 1:8', kategori: 'Splitter', merek: 'Generic', stok: 25, satuan: 'Pcs', kondisi: 'Baik', lokasi: 'Gudang A', stokMinimum: 10, createdAt: new Date().toISOString() }
    ];

    this.data.tagihan = [
      { id: 'TG-DEMO1', pelangganId: 'P-DEMO1', paket: 'Fiber 20Mbps', periode: '2026-11', jatuhTempo: '2026-11-10', total: 250000, status: 'Belum Dibayar', createdAt: new Date().toISOString() },
      { id: 'TG-DEMO2', pelangganId: 'P-DEMO2', paket: 'Fiber 10Mbps', periode: '2026-11', jatuhTempo: '2026-11-10', total: 150000, status: 'Lunas', createdAt: new Date().toISOString() }
    ];

    this.data.pembayaran = [
      { id: 'BY-DEMO1', tagihanId: 'TG-DEMO2', pelangganId: 'P-DEMO2', tanggal: '2026-11-05', metode: 'Transfer Bank', jumlah: 150000, status: 'Terverifikasi', createdAt: new Date().toISOString() }
    ];

    this.data.users = [
      { id: 'US-DEMO1', username: 'master', password: 'master123', role: 'master', createdAt: new Date().toISOString() },
      { id: 'US-DEMO2', username: 'cs', password: 'cs123', role: 'cs', createdAt: new Date().toISOString() },
      { id: 'US-DEMO3', username: 'teknisi', password: 'teknisi123', role: 'teknisi', createdAt: new Date().toISOString() }
    ];

    this.data.settings = {
      sla: {
        rendah: { respons: 4, selesai: 24 },
        sedang: { respons: 2, selesai: 12 },
        tinggi: { respons: 0.5, selesai: 4 }
      }
    };

    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    this.saveData();
  },

  // ===== RENDER: DASHBOARD =====
  renderDashboard() {
    if (!this.currentUser) return;
    const statsContainer = document.getElementById('dashboardStats');
    if (!statsContainer) return;

    const role = this.currentUser?.role || 'master';
    let cards = [];

    if (role === 'master') {
      cards = [
        { label: 'Total Pelanggan', value: this.data.pelanggan.length, icon: 'users', color: '#3b82f6' },
        { label: 'Total Pengguna', value: this.data.users.length, icon: 'user', color: '#8b5cf6' },
        { label: 'Total Instalasi', value: this.data.instalasi.length, icon: 'wifi', color: '#f59e0b' },
        { label: 'Pemeliharaan', value: this.data.maintenance.length, icon: 'tool', color: '#6366f1' },
        { label: 'Stok Barang', value: this.data.inventory.reduce((sum, i) => sum + (parseInt(i.stok) || 0), 0), icon: 'package', color: '#06b6d4' },
        { label: 'Total Tagihan', value: this.data.tagihan.length, icon: 'file', color: '#10b981' }
      ];
    } else if (role === 'cs') {
      const baru = this.data.pelanggan.filter(p => {
        const created = new Date(p.createdAt);
        const now = new Date();
        return (now - created) < (30 * 24 * 60 * 60 * 1000);
      }).length;
      cards = [
        { label: 'Total Pelanggan', value: this.data.pelanggan.length, icon: 'users', color: '#3b82f6' },
        { label: 'Pelanggan Baru', value: baru, icon: 'user', color: '#10b981' },
        { label: 'Instalasi', value: this.data.instalasi.length, icon: 'wifi', color: '#f59e0b' },
        { label: 'Pengaduan Masuk', value: this.data.maintenance.filter(m => m.status === 'Menunggu').length, icon: 'alert', color: '#ef4444' },
        { label: 'Pemeliharaan', value: this.data.maintenance.filter(m => m.status === 'Sedang Diproses').length, icon: 'tool', color: '#6366f1' }
      ];
    } else if (role === 'teknisi') {
      const myMaintenance = this.data.maintenance.filter(m => m.teknisiId && this.isMyWork(m.teknisiId));
      const myInstalasi = this.data.instalasi.filter(i => i.teknisiId && this.isMyWork(i.teknisiId));
      cards = [
        { label: 'Pekerjaan Saya', value: myMaintenance.length + myInstalasi.length, icon: 'tool', color: '#3b82f6' },
        { label: 'Instalasi Menunggu', value: myInstalasi.filter(i => i.status === 'Menunggu').length, icon: 'clock', color: '#f59e0b' },
        { label: 'Instalasi Diproses', value: myInstalasi.filter(i => i.status === 'Diproses').length, icon: 'wifi', color: '#6366f1' },
        { label: 'Pemeliharaan', value: myMaintenance.filter(m => m.status === 'Sedang Diproses').length, icon: 'alert', color: '#ef4444' },
        { label: 'Selesai', value: myMaintenance.filter(m => m.status === 'Selesai').length + myInstalasi.filter(i => i.status === 'Selesai').length, icon: 'check', color: '#10b981' }
      ];
    }

    statsContainer.innerHTML = cards.map(card => `
      <div class="stat-card">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="${card.color}" stroke-width="2" width="32" height="32">
            ${this.getIconPath(card.icon)}
          </svg>
        </div>
        <div class="stat-info">
          <h3>${card.value}</h3>
          <p>${card.label}</p>
        </div>
      </div>
    `).join('');

    this.renderRecentActivity();
  },

  isMyWork(teknisiId) {
    return true;
  },

  renderRecentActivity() {
    const tbody = document.querySelector('#recent-table tbody');
    if (!tbody) return;

    const recent = [];
    this.data.instalasi.slice(-3).reverse().forEach(i => {
      recent.push({ id: i.id, info: 'Instalasi: ' + this.getCustomerName(i.pelangganId), date: i.tanggal, status: i.status });
    });
    this.data.maintenance.slice(-3).reverse().forEach(m => {
      recent.push({ id: m.id, info: 'Pemeliharaan: ' + this.getCustomerName(m.pelangganId), date: m.tanggal, status: m.status });
    });
    this.data.tagihan.slice(-2).reverse().forEach(t => {
      recent.push({ id: t.id, info: 'Tagihan: ' + this.getCustomerName(t.pelangganId), date: t.periode || t.createdAt, status: t.status });
    });

    recent.sort((a, b) => new Date(b.date) - new Date(a.date));
    const display = recent.slice(0, 8);

    if (display.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><p>Belum ada aktivitas</p></td></tr>';
      return;
    }

    tbody.innerHTML = display.map(item => `
      <tr>
        <td><strong>${item.id}</strong></td>
        <td>${item.info}</td>
        <td>${item.date}</td>
        <td><span class="badge ${this.getBadgeClass(item.status, 'status')}">${item.status}</span></td>
      </tr>
    `).join('');
  },

  // ===== RENDER: PELANGGAN =====
  renderPelanggan() {
    const tbody = document.querySelector('#pelanggan-table tbody');
    if (!tbody) return;
    if (this.data.pelanggan.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><span class="icon">👥</span><p>Belum ada data pelanggan</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.pelanggan.map(p => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td>${p.nama}</td>
        <td>${p.noHp}</td>
        <td>${p.alamat}</td>
        <td>${p.paket || '-'}</td>
        <td><span class="badge ${this.getBadgeClass(p.status, 'status')}">${p.status || 'Aktif'}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('pelanggan', '${p.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('pelanggan', '${p.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: TEKNISI =====
  renderTeknisi() {
    const tbody = document.querySelector('#teknisi-table tbody');
    if (!tbody) return;
    if (this.data.teknisi.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><span class="icon">🔧</span><p>Belum ada data teknisi</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.teknisi.map(t => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${t.nama}</td>
        <td>${t.noHp}</td>
        <td>${t.alamat || '-'}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('teknisi', '${t.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('teknisi', '${t.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: PAKET =====
  renderPaket() {
    const tbody = document.querySelector('#paket-table tbody');
    if (!tbody) return;
    if (this.data.paket.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><span class="icon">📦</span><p>Belum ada paket internet</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.paket.map(p => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td>${p.nama}</td>
        <td>${p.kecepatan}</td>
        <td>Rp ${parseInt(p.harga).toLocaleString('id-ID')}</td>
        <td>${p.deskripsi || '-'}</td>
        <td><span class="badge ${this.getBadgeClass(p.status, 'status')}">${p.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('paket', '${p.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('paket', '${p.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: PROSPEK =====
  renderProspek() {
    const tbody = document.querySelector('#prospek-table tbody');
    if (!tbody) return;
    let prospekList = [...this.data.prospek];

    const search = document.getElementById('prospek-search')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('prospek-filter-status')?.value || '';

    if (search) {
      prospekList = prospekList.filter(p => p.nama.toLowerCase().includes(search));
    }
    if (statusFilter) {
      prospekList = prospekList.filter(p => p.status === statusFilter);
    }

    if (prospekList.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><span class="icon">🎯</span><p>Tidak ada data prospek</p></td></tr>';
      return;
    }

    tbody.innerHTML = prospekList.map(p => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td>${p.nama}</td>
        <td>${p.noWa}</td>
        <td>${p.alamat}</td>
        <td>${p.paket || '-'}</td>
        <td>${p.salesName || '-'}</td>
        <td><span class="badge ${this.getBadgeClass(p.status, 'status')}">${p.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('prospek', '${p.id}')">Edit</button>
            <button class="btn btn-sm btn-edit" onclick="app.convertProspekToPelanggan('${p.id}')">Jadi Pelanggan</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('prospek', '${p.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  filterProspek() {
    this.renderProspek();
  },

  convertProspekToPelanggan(prospekId) {
    const prospek = this.data.prospek.find(p => p.id === prospekId);
    if (!prospek) return;

    if (!confirm('Ubah prospek ini menjadi data pelanggan?')) return;

    const exists = this.data.pelanggan.some(p => p.nama === prospek.nama);
    if (exists) {
      this.showToast('Pelanggan dengan nama tersebut sudah ada!', 'error');
      return;
    }

    this.data.pelanggan.push({
      id: this.generateId('P'),
      nama: prospek.nama,
      noHp: prospek.noWa,
      alamat: prospek.alamat,
      paket: prospek.paket,
      status: 'Aktif',
      createdAt: new Date().toISOString()
    });
    prospek.status = 'Berhasil';
    this.saveData();
    this.renderProspek();
    this.renderPelanggan();
    this.renderDashboard();
    this.showToast('Prospek berhasil diubah menjadi pelanggan!', 'success');
  },

  // ===== RENDER: INSTALASI =====
  renderInstalasi() {
    const tbody = document.querySelector('#instalasi-table tbody');
    if (!tbody) return;
    if (this.data.instalasi.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><span class="icon">📡</span><p>Belum ada data instalasi</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.instalasi.map(i => `
      <tr>
        <td><strong>${i.id}</strong></td>
        <td>${this.getCustomerName(i.pelangganId)}</td>
        <td>${this.getTechnicianName(i.teknisiId)}</td>
        <td>${i.tanggal}</td>
        <td>${i.alamat}</td>
        <td><span class="badge ${this.getBadgeClass(i.status, 'status')}">${i.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('instalasi', '${i.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('instalasi', '${i.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: MAINTENANCE =====
  renderMaintenance() {
    const tbody = document.querySelector('#maintenance-table tbody');
    if (!tbody) return;

    const total = this.data.maintenance.length;
    const menunggu = this.data.maintenance.filter(m => m.status === 'Menunggu').length;
    const dijadwalkan = this.data.maintenance.filter(m => m.status === 'Dijadwalkan').length;
    const diproses = this.data.maintenance.filter(m => m.status === 'Sedang Diproses').length;
    const selesai = this.data.maintenance.filter(m => m.status === 'Selesai').length;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('maint-total', total);
    setText('maint-menunggu', menunggu);
    setText('maint-dijadwalkan', dijadwalkan);
    setText('maint-diproses', diproses);
    setText('maint-selesai', selesai);

    if (this.data.maintenance.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><span class="icon">🔧</span><p>Belum ada laporan pemeliharaan</p></td></tr>';
      return;
    }

    tbody.innerHTML = this.data.maintenance.map(m => `
      <tr>
        <td><strong>${m.id}</strong></td>
        <td>${this.getCustomerName(m.pelangganId)}</td>
        <td>${m.jenisGangguan}</td>
        <td>${m.tanggal}</td>
        <td><span class="badge ${this.getBadgeClass(m.prioritas, 'priority')}">${m.prioritas}</span></td>
        <td><span class="badge ${this.getBadgeClass(m.status, 'status')}">${m.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('maintenance', '${m.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('maintenance', '${m.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: SLA =====
  renderSLA() {
    const tbody = document.querySelector('#sla-table tbody');
    if (!tbody) return;

    const slaList = this.data.maintenance.filter(m => m.status !== 'Selesai').map(m => {
      const slaConfig = this.data.settings?.sla || { rendah: { respons: 4, selesai: 24 }, sedang: { respons: 2, selesai: 12 }, tinggi: { respons: 0.5, selesai: 4 } };
      const config = slaConfig[m.prioritas?.toLowerCase()] || slaConfig.sedang;

      const finishTargetMs = config.selesai * 60 * 60 * 1000;
      const created = new Date(m.createdAt);
      const now = new Date();
      const finishDiff = now - created;

      let slaStatus = 'Memenuhi';
      if (finishDiff > finishTargetMs) slaStatus = 'Lewat Batas';
      else if (finishDiff > finishTargetMs * 0.8) slaStatus = 'Hampir Lewat';

      return {
        id: m.id,
        pelanggan: this.getCustomerName(m.pelangganId),
        jenis: m.jenisGangguan,
        prioritas: m.prioritas,
        targetRespons: config.respons + ' jam',
        targetSelesai: config.selesai + ' jam',
        slaStatus: slaStatus
      };
    });

    const memenuhi = slaList.filter(s => s.slaStatus === 'Memenuhi').length;
    const hampir = slaList.filter(s => s.slaStatus === 'Hampir Lewat').length;
    const lewat = slaList.filter(s => s.slaStatus === 'Lewat Batas').length;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('sla-total', slaList.length);
    setText('sla-memenuhi', memenuhi);
    setText('sla-hampir', hampir);
    setText('sla-lewat', lewat);

    if (slaList.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>Semua tiket sudah selesai</p></td></tr>';
      return;
    }

    tbody.innerHTML = slaList.map(s => `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.pelanggan}</td>
        <td>${s.jenis}</td>
        <td><span class="badge ${this.getBadgeClass(s.prioritas, 'priority')}">${s.prioritas}</span></td>
        <td>${s.targetRespons}</td>
        <td>${s.targetSelesai}</td>
        <td><span class="badge ${s.slaStatus === 'Memenuhi' ? 'badge-selesai' : s.slaStatus === 'Hampir Lewat' ? 'badge-sedang' : 'badge-terlambat'}">${s.slaStatus}</span></td>
      </tr>
    `).join('');
  },

  // ===== RENDER: TAGIHAN =====
  renderTagihan() {
    const tbody = document.querySelector('#tagihan-table tbody');
    if (!tbody) return;

    const total = this.data.tagihan.length;
    const lunas = this.data.tagihan.filter(t => t.status === 'Lunas').length;
    const belum = this.data.tagihan.filter(t => t.status === 'Belum Dibayar').length;
    const terlambat = this.data.tagihan.filter(t => t.status === 'Terlambat').length;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('tagihan-total', total);
    setText('tagihan-lunas', lunas);
    setText('tagihan-belum', belum);
    setText('tagihan-terlambat', terlambat);

    if (this.data.tagihan.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><span class="icon">📄</span><p>Belum ada tagihan</p></td></tr>';
      return;
    }

    tbody.innerHTML = this.data.tagihan.map(t => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${this.getCustomerName(t.pelangganId)}</td>
        <td>${t.paket || '-'}</td>
        <td>${t.periode || '-'}</td>
        <td>${t.jatuhTempo || '-'}</td>
        <td>Rp ${parseInt(t.total || 0).toLocaleString('id-ID')}</td>
        <td><span class="badge ${this.getBadgeClass(t.status, 'status')}">${t.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('tagihan', '${t.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('tagihan', '${t.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: PEMBAYARAN =====
  renderPembayaran() {
    const tbody = document.querySelector('#pembayaran-table tbody');
    if (!tbody) return;
    if (this.data.pembayaran.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><span class="icon">💰</span><p>Belum ada data pembayaran</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.pembayaran.map(p => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td>${this.getCustomerName(p.pelangganId)}</td>
        <td>${p.tagihanId || '-'}</td>
        <td>${p.tanggal}</td>
        <td>${p.metode}</td>
        <td>Rp ${parseInt(p.jumlah || 0).toLocaleString('id-ID')}</td>
        <td><span class="badge ${this.getBadgeClass(p.status, 'status')}">${p.status}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('pembayaran', '${p.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('pembayaran', '${p.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: INVOICE =====
  renderInvoice() {
    const tbody = document.querySelector('#invoice-table tbody');
    if (!tbody) return;
    if (this.data.invoice.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><span class="icon">📋</span><p>Belum ada invoice</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.invoice.map(inv => `
      <tr>
        <td><strong>${inv.noInvoice || inv.id}</strong></td>
        <td>${this.getCustomerName(inv.pelangganId)}</td>
        <td>${inv.tagihanId || '-'}</td>
        <td>${inv.tanggal}</td>
        <td>Rp ${parseInt(inv.total || 0).toLocaleString('id-ID')}</td>
        <td><span class="badge ${this.getBadgeClass(inv.status, 'status')}">${inv.status || 'Draft'}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-secondary" onclick="window.print()">Cetak</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: INVENTORY =====
  renderInventory() {
    const tbody = document.querySelector('#inventory-table tbody');
    if (!tbody) return;
    let items = [...this.data.inventory];

    const search = document.getElementById('inventory-search')?.value.toLowerCase() || '';
    const kategoriFilter = document.getElementById('inventory-filter-kategori')?.value || '';

    if (search) items = items.filter(i => i.nama.toLowerCase().includes(search));
    if (kategoriFilter) items = items.filter(i => i.kategori === kategoriFilter);

    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="empty-state"><span class="icon">📦</span><p>Tidak ada data barang</p></td></tr>';
      return;
    }

    tbody.innerHTML = items.map(i => {
      const stokStatus = parseInt(i.stok) <= parseInt(i.stokMinimum) ? (parseInt(i.stok) <= 0 ? 'Habis' : 'Menipis') : 'Aman';
      const badgeClass = stokStatus === 'Aman' ? 'badge-stok-aman' : stokStatus === 'Menipis' ? 'badge-stok-menipis' : 'badge-stok-habis';
      return `
        <tr>
          <td><strong>${i.id}</strong></td>
          <td>${i.kode}</td>
          <td>${i.nama}</td>
          <td>${i.kategori}</td>
          <td>${i.merek || '-'}</td>
          <td><strong>${i.stok}</strong> ${i.satuan}</td>
          <td><span class="badge ${badgeClass}">${stokStatus}</span></td>
          <td>${i.lokasi || '-'}</td>
          <td><span class="badge ${i.kondisi === 'Baik' ? 'badge-selesai' : 'badge-terlambat'}">${i.kondisi}</span></td>
          <td>
            <div class="action-btns">
              <button class="btn btn-sm btn-edit" onclick="app.editItem('inventory', '${i.id}')">Edit</button>
              <button class="btn btn-sm btn-delete" onclick="app.deleteItem('inventory', '${i.id}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterInventory() {
    this.renderInventory();
  },

  // ===== RENDER: BARANG MASUK =====
  renderBarangMasuk() {
    const tbody = document.querySelector('#barang-masuk-table tbody');
    if (!tbody) return;
    if (this.data.barangMasuk.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><span class="icon">📥</span><p>Belum ada barang masuk</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.barangMasuk.map(b => `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>${b.inventoryId ? (this.data.inventory.find(i => i.id === b.inventoryId)?.nama || b.inventoryId) : '-'}</td>
        <td>${b.jumlah}</td>
        <td>${b.tanggal}</td>
        <td>${b.supplier || '-'}</td>
        <td>${b.keterangan || '-'}</td>
      </tr>
    `).join('');
  },

  // ===== RENDER: BARANG KELUAR =====
  renderBarangKeluar() {
    const tbody = document.querySelector('#barang-keluar-table tbody');
    if (!tbody) return;
    if (this.data.barangKeluar.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><span class="icon">📤</span><p>Belum ada barang keluar</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.barangKeluar.map(b => `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>${b.inventoryId ? (this.data.inventory.find(i => i.id === b.inventoryId)?.nama || b.inventoryId) : '-'}</td>
        <td>${b.jumlah}</td>
        <td>${b.tanggal}</td>
        <td>${b.pekerjaan}</td>
        <td>${this.getTechnicianName(b.teknisiId)}</td>
      </tr>
    `).join('');
  },

  // ===== RENDER: STOK HISTORY =====
  renderStokHistory() {
    const tbody = document.querySelector('#stok-history-table tbody');
    if (!tbody) return;
    if (this.data.stokHistory.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><span class="icon">📋</span><p>Belum ada riwayat stok</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.stokHistory.slice().reverse().map(s => `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.barangNama}</td>
        <td><span class="badge ${s.jenis === 'Masuk' ? 'badge-selesai' : 'badge-diproses'}">${s.jenis}</span></td>
        <td>${s.jumlah}</td>
        <td>${s.tanggal}</td>
        <td>${s.keterangan || '-'}</td>
      </tr>
    `).join('');
  },

  // ===== RENDER: USERS =====
  renderUsers() {
    const tbody = document.querySelector('#users-table tbody');
    if (!tbody) return;
    if (this.data.users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><span class="icon">👥</span><p>Belum ada pengguna</p></td></tr>';
      return;
    }
    tbody.innerHTML = this.data.users.map(u => `
      <tr>
        <td><strong>${u.id}</strong></td>
        <td>${u.username}</td>
        <td><span class="badge badge-prospek">${ROLES[u.role]?.name || u.role}</span></td>
        <td>${u.createdAt ? new Date(u.createdAt).toLocaleDateString('id-ID') : '-'}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="app.editItem('user', '${u.id}')">Edit</button>
            <button class="btn btn-sm btn-delete" onclick="app.deleteItem('users', '${u.id}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ===== RENDER: LAPORAN =====
  renderLaporan() {
    const summary = document.getElementById('laporan-summary');
    const tables = document.getElementById('laporan-tables');
    if (!summary || !tables) return;

    const totalInstalasi = this.data.instalasi.length;
    const totalMaintenance = this.data.maintenance.length;
    const totalPelanggan = this.data.pelanggan.length;
    const totalPendapatan = this.data.pembayaran.filter(p => p.status === 'Terverifikasi').reduce((sum, p) => sum + (parseInt(p.jumlah) || 0), 0);

    summary.innerHTML = `
      <div class="report-card"><h4>Total Pelanggan</h4><p>${totalPelanggan}</p></div>
      <div class="report-card"><h4>Total Instalasi</h4><p>${totalInstalasi}</p></div>
      <div class="report-card"><h4>Total Pemeliharaan</h4><p>${totalMaintenance}</p></div>
      <div class="report-card"><h4>Total Pendapatan</h4><p>Rp ${totalPendapatan.toLocaleString('id-ID')}</p></div>
    `;

    tables.innerHTML = `
      <h4 class="section-subtitle">Laporan Instalasi</h4>
      <div class="report-table-wrapper">
        <table>
          <thead><tr><th>ID</th><th>Pelanggan</th><th>Teknisi</th><th>Tanggal</th><th>Status</th></tr></thead>
          <tbody>${this.data.instalasi.map(i => `
            <tr><td>${i.id}</td><td>${this.getCustomerName(i.pelangganId)}</td><td>${this.getTechnicianName(i.teknisiId)}</td><td>${i.tanggal}</td><td><span class="badge ${this.getBadgeClass(i.status, 'status')}">${i.status}</span></td></tr>
          `).join('')}</tbody>
        </table>
      </div>
      <h4 class="section-subtitle">Laporan Pemeliharaan</h4>
      <div class="report-table-wrapper">
        <table>
          <thead><tr><th>ID</th><th>Pelanggan</th><th>Jenis</th><th>Tanggal</th><th>Status</th></tr></thead>
          <tbody>${this.data.maintenance.map(m => `
            <tr><td>${m.id}</td><td>${this.getCustomerName(m.pelangganId)}</td><td>${m.jenisGangguan}</td><td>${m.tanggal}</td><td><span class="badge ${this.getBadgeClass(m.status, 'status')}">${m.status}</span></td></tr>
          `).join('')}</tbody>
        </table>
      </div>
    `;
  },

  // ===== EDIT ITEM =====
  editItem(type, id) {
    let data;
    switch(type) {
      case 'pelanggan': data = this.data.pelanggan.find(p => p.id === id); break;
      case 'teknisi': data = this.data.teknisi.find(t => t.id === id); break;
      case 'instalasi': data = this.data.instalasi.find(i => i.id === id); break;
      case 'maintenance': data = this.data.maintenance.find(m => m.id === id); break;
      case 'paket': data = this.data.paket.find(p => p.id === id); break;
      case 'prospek': data = this.data.prospek.find(p => p.id === id); break;
      case 'inventory': data = this.data.inventory.find(i => i.id === id); break;
      case 'tagihan': data = this.data.tagihan.find(t => t.id === id); break;
      case 'pembayaran': data = this.data.pembayaran.find(p => p.id === id); break;
      case 'user': data = this.data.users.find(u => u.id === id); break;
    }
    if (data) this.openModal(type, data);
  },

  // ===== SETTINGS =====
  saveSettings() {
    const rendahRespons = parseFloat(document.getElementById('sla-rendah-respons').value) || 4;
    const rendahSelesai = parseFloat(document.getElementById('sla-rendah-selesai').value) || 24;
    const sedangRespons = parseFloat(document.getElementById('sla-sedang-respons').value) || 2;
    const sedangSelesai = parseFloat(document.getElementById('sla-sedang-selesai').value) || 12;
    const tinggiRespons = parseFloat(document.getElementById('sla-tinggi-respons').value) || 0.5;
    const tinggiSelesai = parseFloat(document.getElementById('sla-tinggi-selesai').value) || 4;

    this.data.settings = {
      sla: {
        rendah: { respons: rendahRespons, selesai: rendahSelesai },
        sedang: { respons: sedangRespons, selesai: sedangSelesai },
        tinggi: { respons: tinggiRespons, selesai: tinggiSelesai }
      }
    };
    this.saveData();
    this.showToast('Pengaturan SLA berhasil disimpan', 'success');
  }
};

// ===== START APP =====
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
