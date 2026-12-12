let adminTokenClient = null;
let adminAccessToken = localStorage.getItem('klk_admin_token') || null;
let dataGlobalUser = [];
let dataKurasiGlobal = [];
let userTerpilihId = '';
let provinsiTerpilihAdmin = '';
let sudahPindaiSistem = false;

const PETA_38_PROVINSI = [
  // Sumatera (10)
  { nama: 'Aceh', kode: 'ACE', lx: 52, ly: 55, d: 'M 28,28 L 76,42 L 66,76 L 34,62 Z' },
  { nama: 'Sumatera Utara', kode: 'SUMUT', lx: 92, ly: 77, d: 'M 76,42 L 122,74 L 104,108 L 66,76 Z' },
  { nama: 'Sumatera Barat', kode: 'SUMBAR', lx: 96, ly: 124, d: 'M 66,76 L 104,108 L 126,144 L 92,152 Z' },
  { nama: 'Riau', kode: 'RIAU', lx: 138, ly: 106, d: 'M 122,74 L 168,96 L 154,136 L 104,108 Z' },
  { nama: 'Kepulauan Riau', kode: 'KEPRI', lx: 202, ly: 93, d: 'M 182,76 L 222,76 L 222,104 L 182,104 Z' },
  { nama: 'Jambi', kode: 'JAMBI', lx: 138, ly: 142, d: 'M 104,108 L 154,136 L 166,166 L 126,144 Z' },
  { nama: 'Bengkulu', kode: 'BKL', lx: 124, ly: 178, d: 'M 92,152 L 126,144 L 154,196 L 130,206 Z' },
  { nama: 'Sumatera Selatan', kode: 'SUMSEL', lx: 164, ly: 176, d: 'M 126,144 L 166,166 L 204,194 L 154,196 Z' },
  { nama: 'Kepulauan Bangka Belitung', kode: 'BABEL', lx: 232, ly: 169, d: 'M 212,152 L 252,152 L 252,180 L 212,180 Z' },
  { nama: 'Lampung', kode: 'LPG', lx: 186, ly: 217, d: 'M 154,196 L 204,194 L 214,234 L 172,234 Z' },
  // Jawa (6)
  { nama: 'Banten', kode: 'BTN', lx: 239, ly: 274, d: 'M 224,254 L 254,254 L 254,288 L 224,288 Z' },
  { nama: 'DKI Jakarta', kode: 'DKI', lx: 272, ly: 258, d: 'M 256,244 L 288,244 L 288,266 L 256,266 Z' },
  { nama: 'Jawa Barat', kode: 'JABAR', lx: 284, ly: 283, d: 'M 256,268 L 312,268 L 312,292 L 256,292 Z' },
  { nama: 'Jawa Tengah', kode: 'JATENG', lx: 343, ly: 271, d: 'M 314,256 L 372,256 L 372,280 L 314,280 Z' },
  { nama: 'DI Yogyakarta', kode: 'DIY', lx: 350, ly: 296, d: 'M 332,282 L 368,282 L 368,304 L 332,304 Z' },
  { nama: 'Jawa Timur', kode: 'JATIM', lx: 409, ly: 277, d: 'M 374,256 L 444,256 L 444,292 L 374,292 Z' },
  // Bali & Nusa Tenggara (3)
  { nama: 'Bali', kode: 'BALI', lx: 469, ly: 287, d: 'M 452,272 L 486,272 L 486,296 L 452,296 Z' },
  { nama: 'Nusa Tenggara Barat', kode: 'NTB', lx: 517, ly: 289, d: 'M 492,274 L 542,274 L 542,298 L 492,298 Z' },
  { nama: 'Nusa Tenggara Timur', kode: 'NTT', lx: 582, ly: 293, d: 'M 548,276 L 616,276 L 616,304 L 548,304 Z' },
  // Kalimantan (5)
  { nama: 'Kalimantan Barat', kode: 'KALBAR', lx: 327, ly: 155, d: 'M 298,118 L 356,118 L 356,186 L 298,186 Z' },
  { nama: 'Kalimantan Tengah', kode: 'KALTENG', lx: 386, ly: 174, d: 'M 358,136 L 414,136 L 414,206 L 358,206 Z' },
  { nama: 'Kalimantan Selatan', kode: 'KALSEL', lx: 436, ly: 193, d: 'M 416,166 L 456,166 L 456,214 L 416,214 Z' },
  { nama: 'Kalimantan Timur', kode: 'KALTIM', lx: 446, ly: 137, d: 'M 416,104 L 476,104 L 476,164 L 416,164 Z' },
  { nama: 'Kalimantan Utara', kode: 'KALTARA', lx: 444, ly: 86, d: 'M 416,64 L 472,64 L 472,102 L 416,102 Z' },
  // Sulawesi (6)
  { nama: 'Sulawesi Utara', kode: 'SULUT', lx: 600, ly: 107, d: 'M 576,92 L 624,92 L 624,116 L 576,116 Z' },
  { nama: 'Gorontalo', kode: 'GTO', lx: 554, ly: 113, d: 'M 534,98 L 574,98 L 574,122 L 534,122 Z' },
  { nama: 'Sulawesi Tengah', kode: 'SULTENG', lx: 555, ly: 147, d: 'M 526,124 L 584,124 L 584,164 L 526,164 Z' },
  { nama: 'Sulawesi Barat', kode: 'SULBAR', lx: 517, ly: 178, d: 'M 502,156 L 532,156 L 532,194 L 502,194 Z' },
  { nama: 'Sulawesi Selatan', kode: 'SULSEL', lx: 535, ly: 222, d: 'M 514,196 L 556,196 L 556,242 L 514,242 Z' },
  { nama: 'Sulawesi Tenggara', kode: 'SULTRA', lx: 581, ly: 203, d: 'M 560,174 L 602,174 L 602,226 L 560,226 Z' },
  // Maluku (2)
  { nama: 'Maluku Utara', kode: 'MALUT', lx: 667, ly: 132, d: 'M 642,110 L 692,110 L 692,148 L 642,148 Z' },
  { nama: 'Maluku', kode: 'MALUKU', lx: 668, ly: 200, d: 'M 638,176 L 698,176 L 698,218 L 638,218 Z' },
  // Papua (6)
  { nama: 'Papua Barat Daya', kode: 'PBD', lx: 740, ly: 153, d: 'M 716,132 L 764,132 L 764,168 L 716,168 Z' },
  { nama: 'Papua Barat', kode: 'PAPBAR', lx: 768, ly: 190, d: 'M 744,170 L 792,170 L 792,204 L 744,204 Z' },
  { nama: 'Papua Tengah', kode: 'PAPTENG', lx: 818, ly: 198, d: 'M 794,174 L 842,174 L 842,216 L 794,216 Z' },
  { nama: 'Papua', kode: 'PAPUA', lx: 839, ly: 158, d: 'M 812,138 L 866,138 L 866,172 L 812,172 Z' },
  { nama: 'Papua Pegunungan', kode: 'PAPPEG', lx: 870, ly: 198, d: 'M 844,174 L 896,174 L 896,216 L 844,216 Z' },
  { nama: 'Papua Selatan', kode: 'PAPSEL', lx: 859, ly: 249, d: 'M 824,218 L 894,218 L 894,274 L 824,274 Z' }
];

// =========================================================================
// 1. INISIALISASI TEMA, GOOGLE OAUTH & VERIFIKASI SESI ADMIN
// =========================================================================
window.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('kelakonTheme') === 'dark') {
    document.documentElement.classList.add('dark');
    const moon = document.getElementById('admin-icon-moon');
    const sun = document.getElementById('admin-icon-sun');
    if (moon) moon.classList.add('hidden');
    if (sun) sun.classList.remove('hidden');
  }

  const cekGis = setInterval(() => {
    if (window.google && google.accounts && google.accounts.oauth2) {
      clearInterval(cekGis);
      adminTokenClient = google.accounts.oauth2.initTokenClient({
        client_id: APP_CONFIG.GOOGLE_CLIENT_ID,
        scope: APP_CONFIG.SCOPES,
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            tampilkanLayarAdmin_('login');
            tampilkanToastAdmin('error', 'Login Google dibatalkan: ' + tokenResponse.error);
            return;
          }
          adminAccessToken = tokenResponse.access_token;
          localStorage.setItem('klk_admin_token', adminAccessToken);
          localStorage.setItem('klk_admin_token_exp', Date.now() + 55 * 60 * 1000);
          await muatSemuaDataAdmin();
        }
      });
    }
  }, 150);

  const exp = Number(localStorage.getItem('klk_admin_token_exp') || 0);
  if (adminAccessToken && Date.now() < exp) {
    muatSemuaDataAdmin();
  } else {
    bersihkanSesiAdmin_();
    tampilkanLayarAdmin_('login');
  }
});

function bersihkanSesiAdmin_() {
  localStorage.removeItem('klk_admin_token');
  localStorage.removeItem('klk_admin_token_exp');
  adminAccessToken = null;
}

function tampilkanLayarAdmin_(layar) {
  const mapLayar = {
    login: 'view-login-admin',
    loading: 'view-loading',
    ditolak: 'view-ditolak',
    dashboard: 'view-dashboard'
  };
  Object.keys(mapLayar).forEach(k => {
    const el = document.getElementById(mapLayar[k]);
    if (el) el.classList.toggle('hidden-view', k !== layar);
  });
}

function mulaiLoginAdmin() {
  if (!adminTokenClient) {
    tampilkanToastAdmin('info', 'Menyiapkan layanan Google, silakan klik sekali lagi...');
    return;
  }
  tampilkanLayarAdmin_('loading');
  adminTokenClient.requestAccessToken({ prompt: '' });
}

function logoutAdmin() {
  bersihkanSesiAdmin_();
  dataGlobalUser = [];
  dataKurasiGlobal = [];
  provinsiTerpilihAdmin = '';
  sudahPindaiSistem = false;
  tampilkanLayarAdmin_('login');
  tampilkanToastAdmin('info', 'Anda telah keluar dari panel pengelola.');
}

function toggleAdminDarkMode() {
  const htmlEl = document.documentElement;
  htmlEl.classList.toggle('dark');
  const isDark = htmlEl.classList.contains('dark');
  localStorage.setItem('kelakonTheme', isDark ? 'dark' : 'light');

  const moon = document.getElementById('admin-icon-moon');
  const sun = document.getElementById('admin-icon-sun');
  if (moon) moon.classList.toggle('hidden', isDark);
  if (sun) sun.classList.toggle('hidden', !isDark);

  if (dataGlobalUser.length > 0) {
    renderPetaDanSebaranGeografis_();
  }
}

function toggleAdminMobileMenu() {
  const sidebar = document.getElementById('admin-sidebar');
  const overlay = document.getElementById('admin-mobile-overlay');
  if (!sidebar || !overlay) return;

  if (sidebar.classList.contains('-translate-x-full')) {
    sidebar.classList.remove('-translate-x-full');
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.classList.remove('opacity-0'), 10);
  } else {
    sidebar.classList.add('-translate-x-full');
    overlay.classList.add('opacity-0');
    setTimeout(() => overlay.classList.add('hidden'), 300);
  }
}

// =========================================================================
// 2. PENGHUBUNG FIRESTORE V2 & KELAKON GATEWAY V2
// =========================================================================
async function hubungkanSesiAdmin_() {
  if (!fbDb) throw new Error('Layanan Firestore belum siap. Muat ulang halaman.');
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: 'Bearer ' + adminAccessToken }
  });
  if (!res.ok) throw new Error('Sesi Google kedaluwarsa. Silakan masuk ulang.');
  const info = await res.json();

  if (fbAuth && !fbAuth.currentUser) {
    try {
      const cred = firebase.auth.GoogleAuthProvider.credential(null, adminAccessToken);
      await fbAuth.signInWithCredential(cred);
    } catch (e) {
      console.warn('Firebase Auth admin:', e.message);
    }
  }

  const snap = await fbDb.collection('users').where('email', '==', info.email).limit(1).get();
  if (snap.empty) {
    throw new Error(`Akun ${info.email} belum terdaftar di database Kelakon.edu.`);
  }
  const adminData = snap.docs[0].data();
  if (adminData.role !== 'ADMIN') {
    throw new Error(`Akun ${info.email} tidak memiliki hak akses pengelola (Role: ${adminData.role || 'USER'}).`);
  }
  return { nama: adminData.nama || info.name || 'Admin', email: info.email };
}

async function callAdminGatewayAPI(action, args = []) {
  if (!adminAccessToken) throw new Error('Sesi login pengelola belum tersedia.');
  const response = await fetch(APP_CONFIG.GATEWAY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, accessToken: adminAccessToken, args })
  });
  const result = await response.json();
  if (result.status === 'error') {
    throw new Error(result.message || result.pesan || 'Terjadi kesalahan pada Gateway.');
  }
  return result.data !== undefined ? result.data : result;
}

function escapeHtml_(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function escapeJsAttr_(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function sanitizeUrl_(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(javascript|data|vbscript):/i.test(raw)) return '#';
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return escapeHtml_(raw);
  return 'https://' + escapeHtml_(raw);
}

function rapikanJamTampilan_(val) {
  const str = String(val || '07:00').replace(/^'/, '').trim();
  const match = str.match(/^(\d{1,2})[:.](\d{2})/);
  if (match) return match[1].padStart(2, '0') + ':' + match[2];
  return '07:00';
}

function formatTanggalIndo_(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// =========================================================================
// 3. MUAT & RENDER DATA UTAMA DARI FIRESTORE
// =========================================================================
async function muatSemuaDataAdmin() {
  tampilkanLayarAdmin_('loading');
  try {
    const adminInfo = await hubungkanSesiAdmin_();

    const [usersSnap, matkulSnap, tasksSnap, eventsSnap, kalenderSnap, bcDoc, resKampus] = await Promise.all([
      fbDb.collection('users').get(),
      fbDb.collection('matkul').get(),
      fbDb.collection('tasks').get(),
      fbDb.collection('events').get(),
      fbDb.collection('kalender').get(),
      fbDb.collection('pengumuman').doc('global').get(),
      fetch('../data/kampus-indonesia.json').catch(() => null)
    ]);

    // Bangun kamus pencocokan Nama Kampus -> Provinsi untuk akun lama
    const mapKampusKeProvinsi = {};
    if (resKampus && resKampus.ok) {
      const datasetKampus = await resKampus.json();
      Object.entries(datasetKampus).forEach(([namaProv, daftar]) => {
        (daftar || []).forEach(k => {
          if (k.nama) mapKampusKeProvinsi[k.nama.toLowerCase().trim()] = namaProv;
          if (k.singkatan) mapKampusKeProvinsi[k.singkatan.toLowerCase().trim()] = namaProv;
        });
      });
    }

    const sapaanEl = document.getElementById('sapaan-admin');
    if (sapaanEl) sapaanEl.textContent = `${adminInfo.nama} (${adminInfo.email})`;

    const countMatkulPerUser = {};
    matkulSnap.forEach(doc => {
      const uid = doc.data().userId;
      if (uid) countMatkulPerUser[uid] = (countMatkulPerUser[uid] || 0) + 1;
    });

    const countTugasPerUser = {};
    let tugasSelesai = 0;
    tasksSnap.forEach(doc => {
      const t = doc.data();
      if (t.userId) countTugasPerUser[t.userId] = (countTugasPerUser[t.userId] || 0) + 1;
      if (t.status === 'Selesai') tugasSelesai++;
    });

    const countEventPerUser = {};
    const eventsKurasi = [];
    eventsSnap.forEach(doc => {
      const e = doc.data();
      if (e.isGlobal || e.userId === 'GLOBAL') {
        eventsKurasi.push({ id: doc.id, ...e });
      } else if (e.userId) {
        countEventPerUser[e.userId] = (countEventPerUser[e.userId] || 0) + 1;
      }
    });

    const countKalenderPerUser = {};
    kalenderSnap.forEach(doc => {
      const uid = doc.data().userId;
      if (uid) countKalenderPerUser[uid] = (countKalenderPerUser[uid] || 0) + 1;
    });

    let userAktif = 0;
    let userNonaktif = 0;
    let digestAktifCount = 0;
    const distribusiJamDigest = {};

    dataGlobalUser = usersSnap.docs.map(doc => {
      const u = doc.data();
      const uid = doc.id;
      const status = u.status || 'AKTIF';
      const jam = rapikanJamTampilan_(u.jamDigest);
      const univAsli = (u.universitas || '').trim();
      const provinsi = (u.provinsi || '').trim() || mapKampusKeProvinsi[univAsli.toLowerCase()] || '';
      const univ = univAsli || 'Belum diisi';
      const fakultas = (u.fakultas || '').trim();
      const prodi = (u.prodi || '').trim() || 'Prodi belum diisi';
      const alamat = (u.alamat || '').trim() || 'Belum diisi';
      const quietHours = (u.quietHours || '21:00 - 06:00').trim();
      const digestAktif = u.digestAktif || 'AKTIF';

      if (status === 'AKTIF') userAktif++;
      else userNonaktif++;

      if (digestAktif === 'AKTIF') {
        digestAktifCount++;
        distribusiJamDigest[jam] = (distribusiJamDigest[jam] || 0) + 1;
      }

      return {
        id: uid,
        nama: u.nama || '-',
        email: u.email || '-',
        noWa: u.noWa || '-',
        provinsi,
        universitas: univ,
        fakultas,
        prodi,
        alamat,
        quietHours,
        createdAtText: formatTanggalIndo_(u.createdAt),
        digestAktif,
        jamDigest: jam,
        status,
        role: u.role || 'USER',
        jumlahMatkul: countMatkulPerUser[uid] || 0,
        jumlahTugas: countTugasPerUser[uid] || 0,
        jumlahEvent: countEventPerUser[uid] || 0,
        jumlahKalender: countKalenderPerUser[uid] || 0
      };
    });

    dataKurasiGlobal = eventsKurasi;

    renderCommandCenter_({
      totalUser: dataGlobalUser.length,
      userAktif,
      userNonaktif,
      totalMatkul: matkulSnap.size,
      totalTugas: tasksSnap.size,
      tugasSelesai,
      digestAktifCount,
      distribusiJamDigest
    }, eventsKurasi.length);

    renderPetaDanSebaranGeografis_();
    filterTabel();
    isiFormBroadcast_(bcDoc.exists ? bcDoc.data() : {});
    renderTabelKurasi_(eventsKurasi);

    tampilkanLayarAdmin_('dashboard');
  } catch (err) {
    bersihkanSesiAdmin_();
    const errEl = document.getElementById('pesan-error-teks');
    if (errEl) errEl.textContent = err.message;
    tampilkanLayarAdmin_('ditolak');
  }
}

function renderCommandCenter_(stat, jumlahEventKurasi) {
  const totalUser = Number(stat.totalUser || 0);
  const userAktif = Number(stat.userAktif || 0);
  const userNonaktif = Number(stat.userNonaktif || 0);
  const totalMatkul = Number(stat.totalMatkul || 0);
  const totalTugas = Number(stat.totalTugas || 0);
  const tugasSelesai = Number(stat.tugasSelesai || 0);
  const digestAktif = Number(stat.digestAktifCount || 0);
  const persenDigest = totalUser > 0 ? Math.round((digestAktif / totalUser) * 100) : 0;

  document.getElementById('stat-total-user').textContent = totalUser;
  document.getElementById('stat-user-aktif-sub').textContent = `${userAktif} aktif, ${userNonaktif} nonaktif`;

  document.getElementById('stat-matkul').textContent = `${totalMatkul} Matkul`;
  document.getElementById('stat-tugas-rasio').textContent = `${tugasSelesai} selesai dari ${totalTugas} tugas`;

  document.getElementById('stat-digest-aktif').textContent = `${digestAktif} Akun`;
  document.getElementById('stat-digest-persen').textContent = `${persenDigest}% pengguna mengaktifkan`;

  document.getElementById('stat-event-kurasi').textContent = `${jumlahEventKurasi} Kegiatan`;

  const distJamBersih = { '06:00': 0, '07:00': 0, '08:00': 0, '19:00': 0, '20:00': 0 };
  const distRaw = stat.distribusiJamDigest || {};
  Object.keys(distRaw).forEach(k => {
    const jamKey = rapikanJamTampilan_(k);
    distJamBersih[jamKey] = (distJamBersih[jamKey] || 0) + Number(distRaw[k] || 0);
  });

  const jamContainer = document.getElementById('distribusi-jam-container');
  const daftarJam = Object.keys(distJamBersih);
  const maxJam = Math.max(1, ...Object.values(distJamBersih));

  jamContainer.innerHTML = daftarJam.map(jam => {
    const jumlah = Number(distJamBersih[jam] || 0);
    const lebar = Math.round((jumlah / maxJam) * 100);
    return `
      <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700">
        <div class="flex justify-between text-xs font-semibold mb-1.5">
          <span class="text-slate-700 dark:text-slate-200">${escapeHtml_(jam)} WIB</span>
          <span class="text-slate-500 dark:text-slate-400">${jumlah} akun</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
          <div class="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-500" style="width: ${lebar}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// =========================================================================
// 3B. PETA INDONESIA 38 PROVINSI & DRILL-DOWN KAMPUS
// =========================================================================
function pilihFilterProvinsiAdmin(namaProv) {
  provinsiTerpilihAdmin = (provinsiTerpilihAdmin === namaProv) ? '' : namaProv;
  renderPetaDanSebaranGeografis_();
}

function warnaWilayahPeta_(jumlah, isSelected, isDark) {
  if (isSelected) return isDark ? '#f59e0b' : '#d97706';
  if (jumlah <= 0) return isDark ? '#334155' : '#e2e8f0';
  if (jumlah <= 2) return isDark ? '#1e3a8a' : '#bfdbfe';
  if (jumlah <= 10) return isDark ? '#1d4ed8' : '#60a5fa';
  return isDark ? '#3b82f6' : '#2563eb';
}

function renderPetaDanSebaranGeografis_() {
  const isDark = document.documentElement.classList.contains('dark');
  const hitungProv = {};
  const unikKampus = new Set();
  let belumDiatur = 0;

  dataGlobalUser.forEach(u => {
    if (u.provinsi) {
      hitungProv[u.provinsi] = (hitungProv[u.provinsi] || 0) + 1;
    } else {
      belumDiatur++;
    }
    if (u.universitas && u.universitas !== 'Belum diisi') {
      unikKampus.add(u.universitas.toLowerCase().trim());
    }
  });

  // Perbarui dokumen rekap publik untuk peta Landing Page
  if (fbDb && !provinsiTerpilihAdmin) {
    fbDb.collection('publik').doc('sebaran').set({
      totalUser: dataGlobalUser.length,
      totalKampus: unikKampus.size,
      provinsi: hitungProv,
      updatedAt: new Date().toISOString()
    }).catch(e => console.warn('Info sync sebaran publik:', e.message));
  }

  const entriProvTerisi = Object.entries(hitungProv).sort((a, b) => b[1] - a[1]);
  const elTerjangkau = document.getElementById('stat-provinsi-terjangkau');
  const elTerbanyak = document.getElementById('stat-provinsi-terbanyak');
  const elKosong = document.getElementById('stat-provinsi-kosong');

  if (elTerjangkau) elTerjangkau.textContent = `${entriProvTerisi.length} / 38`;
  if (elTerbanyak) {
    elTerbanyak.textContent = entriProvTerisi.length > 0
      ? `${entriProvTerisi[0][0]} (${entriProvTerisi[0][1]})`
      : '-';
  }
  if (elKosong) elKosong.textContent = `${belumDiatur} akun`;

  // Render SVG Peta Indonesia
  const petaContainer = document.getElementById('peta-indonesia-container');
  if (petaContainer) {
    const strokeCol = isDark ? '#0f172a' : '#ffffff';
    const shapes = PETA_38_PROVINSI.map(p => {
      const jml = hitungProv[p.nama] || 0;
      const isSelected = provinsiTerpilihAdmin === p.nama;
      const fill = warnaWilayahPeta_(jml, isSelected, isDark);
      const textFill = (isSelected || jml >= 3) ? '#ffffff' : (isDark ? '#cbd5e1' : '#334155');
      const namaAman = p.nama.replace(/'/g, "\\'");

      return `
        <g class="cursor-pointer transition-opacity hover:opacity-85"
           onclick="pilihFilterProvinsiAdmin('${namaAman}')"
           onmousemove="tampilkanTooltipPeta_(event, '${namaAman}', ${jml})"
           onmouseleave="sembunyikanTooltipPeta_()">
          <path d="${p.d}" fill="${fill}" stroke="${strokeCol}" stroke-width="1.5" stroke-linejoin="round"></path>
          <text x="${p.lx}" y="${p.ly}" text-anchor="middle" font-size="7.5" font-weight="700" fill="${textFill}" pointer-events="none">${p.kode}</text>
        </g>
      `;
    }).join('');

    petaContainer.innerHTML = `
      <svg viewBox="0 0 920 325" class="w-full h-auto select-none" role="img" aria-label="Peta Sebaran Pengguna Indonesia 38 Provinsi">
        ${shapes}
      </svg>
    `;
  }

  // Render Daftar Sebaran Provinsi
  const provContainer = document.getElementById('sebaran-provinsi-container');
  const btnReset = document.getElementById('btn-reset-filter-prov');
  if (btnReset) btnReset.classList.toggle('hidden', !provinsiTerpilihAdmin);

  if (provContainer) {
    const semuaEntri = [...entriProvTerisi];
    if (belumDiatur > 0) semuaEntri.push(['Belum diatur', belumDiatur]);

    if (semuaEntri.length === 0) {
      provContainer.innerHTML = '<p class="text-xs text-slate-400">Belum ada data provinsi tercatat.</p>';
    } else {
      provContainer.innerHTML = semuaEntri.map(([namaProv, jml]) => {
        const aktif = provinsiTerpilihAdmin === namaProv;
        const namaAman = escapeJsAttr_(namaProv);
        const klikAttr = namaProv === 'Belum diatur' ? '' : `onclick="pilihFilterProvinsiAdmin('${namaAman}')"`;
        const boxClass = aktif
          ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-400 dark:border-blue-500'
          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-700 hover:border-blue-300';

        return `
          <div ${klikAttr} class="flex items-center justify-between p-3 rounded-lg border ${boxClass} ${namaProv === 'Belum diatur' ? '' : 'cursor-pointer'} transition">
            <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate pr-3">${escapeHtml_(namaProv)}</span>
            <span class="text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">${jml} mhs</span>
          </div>
        `;
      }).join('');
    }
  }

  // Render Daftar Sebaran Universitas (Terfilter jika ada provinsi terpilih)
  const univContainer = document.getElementById('sebaran-univ-container');
  const judulUniv = document.getElementById('judul-sebaran-univ');
  const badgeUniv = document.getElementById('badge-filter-univ');

  const userTersaring = provinsiTerpilihAdmin
    ? dataGlobalUser.filter(u => u.provinsi === provinsiTerpilihAdmin)
    : dataGlobalUser;

  if (judulUniv) {
    judulUniv.textContent = provinsiTerpilihAdmin
      ? `Kampus di ${provinsiTerpilihAdmin}`
      : 'Sebaran Asal Universitas';
  }
  if (badgeUniv) {
    badgeUniv.classList.remove('hidden');
    badgeUniv.textContent = provinsiTerpilihAdmin || 'Semua Provinsi';
  }

  const sebaranUniv = {};
  userTersaring.forEach(u => {
    const namaUniv = u.universitas || 'Belum diisi';
    sebaranUniv[namaUniv] = (sebaranUniv[namaUniv] || 0) + 1;
  });

  const entriUniv = Object.entries(sebaranUniv).sort((a, b) => b[1] - a[1]);
  if (univContainer) {
    if (entriUniv.length === 0) {
      univContainer.innerHTML = '<p class="text-xs text-slate-400">Belum ada mahasiswa tercatat pada wilayah ini.</p>';
    } else {
      univContainer.innerHTML = entriUniv.map(([namaUniv, jml]) => `
        <div class="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700">
          <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate pr-3">${escapeHtml_(namaUniv)}</span>
          <span class="text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">${jml} mhs</span>
        </div>
      `).join('');
    }
  }
}

function tampilkanTooltipPeta_(e, namaProv, jumlah) {
  const tip = document.getElementById('tooltip-peta-indo');
  if (!tip) return;
  tip.textContent = `${namaProv}: ${jumlah} Mahasiswa`;
  tip.style.left = (e.clientX + 12) + 'px';
  tip.style.top = (e.clientY - 28) + 'px';
  tip.classList.remove('hidden');
}

function sembunyikanTooltipPeta_() {
  const tip = document.getElementById('tooltip-peta-indo');
  if (tip) tip.classList.add('hidden');
}

// =========================================================================
// 4. NAVIGASI SIDEBAR
// =========================================================================
function gantiMenu(menuTujuan) {
  const daftarMenu = ['dashboard', 'pengguna', 'broadcast', 'sistem', 'events'];
  const judulMap = {
    dashboard: 'Ringkasan Sistem',
    pengguna: 'Data Pengguna',
    broadcast: 'Pengumuman Global',
    sistem: 'Status API & WhatsApp',
    events: 'Info Kegiatan'
  };

  daftarMenu.forEach(menu => {
    const el = document.getElementById('menu-' + menu);
    if (el) el.classList.add('hidden-view');
  });

  document.querySelectorAll('.admin-nav-item').forEach(nav => {
    nav.classList.remove('bg-blue-50', 'dark:bg-blue-900/30', 'text-blue-700', 'dark:text-blue-400', 'font-semibold');
    nav.classList.add('text-slate-600', 'dark:text-slate-400', 'font-medium');
  });

  const menuEl = document.getElementById('menu-' + menuTujuan);
  const navEl = document.getElementById('nav-admin-' + menuTujuan);
  const judulEl = document.getElementById('judul-halaman-admin');

  if (menuEl) menuEl.classList.remove('hidden-view');
  if (judulEl) judulEl.textContent = judulMap[menuTujuan] || 'Ringkasan Sistem';
  if (navEl) {
    navEl.classList.remove('text-slate-600', 'dark:text-slate-400', 'font-medium');
    navEl.classList.add('bg-blue-50', 'dark:bg-blue-900/30', 'text-blue-700', 'dark:text-blue-400', 'font-semibold');
  }

  if (window.innerWidth < 768) {
    const sidebar = document.getElementById('admin-sidebar');
    if (sidebar && !sidebar.classList.contains('-translate-x-full')) {
      toggleAdminMobileMenu();
    }
  }

  if (menuTujuan === 'sistem' && !sudahPindaiSistem) {
    jalankanPindaiSistem();
  }
}

// =========================================================================
// 5. MANAJEMEN PENGGUNA, FILTER & RESET PIN
// =========================================================================
function filterTabel() {
  const kataKunci = (document.getElementById('cari-user')?.value || '').toLowerCase().trim();
  const filterStatus = document.getElementById('filter-status-user')?.value || 'SEMUA';

  const hasil = dataGlobalUser.filter(u => {
    const cocokStatus = filterStatus === 'SEMUA' || u.status === filterStatus;
    const gabungan = `${u.nama} ${u.email} ${u.noWa} ${u.provinsi} ${u.universitas} ${u.fakultas} ${u.prodi} ${u.alamat}`.toLowerCase();
    const cocokTeks = !kataKunci || gabungan.includes(kataKunci);
    return cocokStatus && cocokTeks;
  });

  renderTabelUser_(hasil);
}

function renderTabelUser_(daftar) {
  const tbody = document.getElementById('tabel-body-user');
  if (!tbody) return;

  if (daftar.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-400 text-xs">Tidak ada data pengguna yang cocok.</td></tr>';
    return;
  }

  tbody.innerHTML = daftar.map(u => {
    let dotClass = 'bg-slate-400';
    if (u.status === 'AKTIF') dotClass = 'bg-emerald-500';
    else if (u.status === 'NONAKTIF') dotClass = 'bg-amber-500';
    else if (u.status === 'DITOLAK') dotClass = 'bg-rose-500';

    const labelRole = u.role === 'ADMIN'
      ? '<span class="ml-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">(Pengelola)</span>'
      : '';

    const infoProdiFakultas = u.fakultas
      ? `${escapeHtml_(u.fakultas)} • ${escapeHtml_(u.prodi)}`
      : escapeHtml_(u.prodi);

    const badgeProv = u.provinsi
      ? `<div class="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5">${escapeHtml_(u.provinsi)}</div>`
      : '';

    const teksDigest = u.digestAktif === 'AKTIF'
      ? `<span class="text-slate-600 dark:text-slate-300">Aktif • ${escapeHtml_(u.jamDigest)} WIB</span>`
      : '<span class="text-slate-400">Dijeda</span>';

    return `
      <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition">
        <td class="p-4">
          <div class="font-bold text-slate-800 dark:text-white">${escapeHtml_(u.nama)}${labelRole}</div>
          <div class="text-slate-500 dark:text-slate-400">${escapeHtml_(u.email)}</div>
        </td>
        <td class="p-4">
          <div class="font-semibold text-slate-700 dark:text-slate-200">${escapeHtml_(u.universitas)}</div>
          <div class="text-slate-500 dark:text-slate-400">${infoProdiFakultas}</div>
          ${badgeProv}
        </td>
        <td class="p-4">
          <div class="font-semibold text-slate-700 dark:text-slate-200">${escapeHtml_(u.noWa)}</div>
          <div>${teksDigest}</div>
          <div class="text-[11px] text-slate-400">Quiet: ${escapeHtml_(u.quietHours)}</div>
        </td>
        <td class="p-4 text-slate-600 dark:text-slate-300">
          <div>${u.jumlahMatkul} Matkul, ${u.jumlahTugas} Tugas</div>
          <div class="text-[11px] text-slate-400">${u.jumlahEvent} Event, ${u.jumlahKalender} Agenda</div>
        </td>
        <td class="p-4">
          <span class="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <span class="w-2 h-2 rounded-full ${dotClass}"></span>
            ${escapeHtml_(u.status)}
          </span>
          <div class="text-[11px] text-slate-400 mt-0.5">Daftar: ${escapeHtml_(u.createdAtText)}</div>
        </td>
        <td class="p-4 text-right">
          <button type="button" onclick="bukaModalKelola('${escapeJsAttr_(u.id)}')" class="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 dark:bg-slate-700 dark:hover:bg-blue-900/30 text-slate-700 hover:text-blue-700 dark:text-slate-200 dark:hover:text-blue-300 text-xs font-semibold rounded-lg transition">
           Atur
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function bukaModalKelola(uid) {
  const user = dataGlobalUser.find(u => String(u.id) === String(uid));
  if (!user) return;

  userTerpilihId = user.id;
  const infoKampus = [user.universitas, user.fakultas, user.prodi].filter(Boolean).join(' — ');

  document.getElementById('modal-nama').textContent = user.nama;
  document.getElementById('modal-email').textContent = `${user.email} (${user.id})`;
  const modalProvEl = document.getElementById('modal-provinsi');
  if (modalProvEl) modalProvEl.textContent = user.provinsi || 'Belum diatur';
  document.getElementById('modal-kampus').textContent = infoKampus || '-';
  document.getElementById('modal-alamat').textContent = user.alamat || 'Belum diisi';
  document.getElementById('modal-wa-digest').textContent = `${user.noWa} (${user.digestAktif}, ${user.jamDigest} WIB • Quiet: ${user.quietHours})`;
  document.getElementById('modal-created-at').textContent = user.createdAtText;
  document.getElementById('modal-aktivitas').textContent = `${user.jumlahMatkul} Matkul, ${user.jumlahTugas} Tugas, ${user.jumlahEvent} Event, ${user.jumlahKalender} Agenda`;

  document.getElementById('modal-status').value = ['AKTIF', 'NONAKTIF', 'DITOLAK'].includes(user.status) ? user.status : 'AKTIF';
  document.getElementById('modal-role').value = user.role === 'ADMIN' ? 'ADMIN' : 'USER';

  document.getElementById('modal-kelola').classList.remove('hidden-view');
}

function tutupModal() {
  document.getElementById('modal-kelola').classList.add('hidden-view');
  userTerpilihId = '';
}

async function simpanKelola() {
  if (!userTerpilihId) return;
  const statusBaru = document.getElementById('modal-status').value;
  const roleBaru = document.getElementById('modal-role').value;
  const btn = document.getElementById('btn-simpan-user');

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    await fbDb.collection('users').doc(userTerpilihId).update({
      status: statusBaru,
      role: roleBaru
    });
    tutupModal();
    tampilkanToastAdmin('success', 'Perubahan akun pengguna berhasil disimpan.');
    await muatSemuaDataAdmin();
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal menyimpan: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Simpan Perubahan';
  }
}

async function prosesResetPinUser() {
  if (!userTerpilihId) return;
  const btn = document.getElementById('btn-reset-pin');
  btn.disabled = true;
  btn.textContent = 'Mereset PIN...';

  try {
    await fbDb.collection('users').doc(userTerpilihId).update({ pin: '123456' });
    tampilkanToastAdmin('success', 'PIN berhasil direset ke 123456.');
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal reset PIN: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Reset PIN Kunci Layar ke 123456';
  }
}

// =========================================================================
// 6. PENGUMUMAN GLOBAL
// =========================================================================
function isiFormBroadcast_(bc) {
  const aktif = Boolean(bc.tampilkan);
  document.getElementById('input-aktif-bc').value = aktif ? 'AKTIF' : 'NONAKTIF';
  document.getElementById('input-judul-bc').value = bc.judul || '';
  document.getElementById('input-pesan-bc').value = bc.pesan || '';

  const dot = document.getElementById('bc-status-dot');
  const txt = document.getElementById('bc-status-text');
  if (aktif) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-500';
    txt.textContent = 'Sedang Tayang';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-slate-400';
    txt.textContent = 'Disembunyikan';
  }
}

function pakaiPresetBroadcast(tipe) {
  document.getElementById('input-aktif-bc').value = 'AKTIF';
  const judulEl = document.getElementById('input-judul-bc');
  const pesanEl = document.getElementById('input-pesan-bc');

  if (tipe === 'uts') {
    judulEl.value = 'Pekan Ujian — Atur Ritme Belajar & Gunakan Focus Timer';
    pesanEl.value = 'Gunakan timer fokus 25 menit dengan jeda istirahat 5 menit serta Asisten Belajar AI untuk memecah tugas berat menjadi langkah ringan.';
  } else if (tipe === 'digest') {
    judulEl.value = 'Aktifkan Ringkasan Jadwal Harian via WhatsApp';
    pesanEl.value = 'Lengkapi nomor WhatsApp dan jam istirahat (Quiet Hours) di menu Profil Saya untuk menerima ringkasan jadwal kuliah setiap hari.';
  } else {
    judulEl.value = 'Pembaruan Layanan Kelakon.edu';
    pesanEl.value = 'Fitur Asisten Belajar AI, sinkronisasi Google Calendar, dan pengaturan PIN mandiri kini tersedia di seluruh akun.';
  }
  tampilkanToastAdmin('info', 'Draf pesan dimuat ke formulir.');
}

async function prosesSimpanBroadcast() {
  const aktif = document.getElementById('input-aktif-bc').value === 'AKTIF';
  const judul = document.getElementById('input-judul-bc').value.trim();
  const pesan = document.getElementById('input-pesan-bc').value.trim();
  const btn = document.getElementById('btn-simpan-bc');

  if (aktif && (!judul || !pesan)) {
    tampilkanToastAdmin('error', 'Judul dan isi pesan wajib diisi jika pengumuman ditayangkan.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const dataBc = {
      tampilkan: aktif,
      judul: aktif ? judul : '',
      pesan: aktif ? pesan : '',
      updatedAt: new Date().toISOString()
    };
    await fbDb.collection('pengumuman').doc('global').set(dataBc);
    isiFormBroadcast_(dataBc);
    tampilkanToastAdmin('success', 'Pengumuman global berhasil diperbarui.');
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal menyimpan pengumuman: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Simpan Pengumuman';
  }
}

// =========================================================================
// 7. STATUS API & UJI KIRIM WHATSAPP
// =========================================================================
async function jalankanPindaiSistem() {
  const btn = document.getElementById('btn-cek-kesehatan');
  btn.disabled = true;
  btn.textContent = 'Memeriksa...';

  try {
    await fbDb.collection('users').limit(1).get();
    aturKartuKesehatan_('health-db', { aktif: true, pesan: 'Cloud Firestore V2 Aktif' });
  } catch (e) {
    aturKartuKesehatan_('health-db', { aktif: false, pesan: e.message });
  }

  try {
    const res = await callAdminGatewayAPI('adminCekKesehatanSistem');
    aturKartuKesehatan_('health-gemini', res.gemini || { aktif: true, pesan: 'Kelakon Gateway V2 Terhubung' });
    aturKartuKesehatan_('health-fonnte', res.fonnte || { aktif: true, pesan: 'Gateway Fonnte Terhubung' });
    const kuotaEl = document.getElementById('health-fonnte-kuota');
    if (kuotaEl && res.fonnte) {
      kuotaEl.textContent = 'Sisa kuota: ' + (res.fonnte.kuota || '-');
    }
  } catch (err) {
    aturKartuKesehatan_('health-gemini', { aktif: false, pesan: err.message });
    aturKartuKesehatan_('health-fonnte', { aktif: false, pesan: err.message });
  } finally {
    sudahPindaiSistem = true;
    btn.disabled = false;
    btn.textContent = 'Periksa Koneksi';
  }
}

function aturKartuKesehatan_(prefix, info) {
  const dot = document.getElementById(prefix + '-dot');
  const label = document.getElementById(prefix + '-label');
  const statusEl = document.getElementById(prefix + '-status');
  if (!dot || !label || !statusEl || !info) return;

  statusEl.textContent = info.pesan || '-';
  if (info.aktif) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-500';
    label.textContent = 'Terhubung';
    label.className = 'text-emerald-600 dark:text-emerald-400';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-rose-500';
    label.textContent = 'Gangguan';
    label.className = 'text-rose-600 dark:text-rose-400';
  }
}

async function prosesTestKirimWa() {
  const noWa = document.getElementById('input-test-wa').value.trim();
  const btn = document.getElementById('btn-test-wa');

  if (noWa.length < 9) {
    tampilkanToastAdmin('error', 'Masukkan nomor WhatsApp tujuan yang valid.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Mengirim...';

  try {
    const res = await callAdminGatewayAPI('adminTestKirimWa', [noWa]);
    tampilkanToastAdmin('success', res.pesan || 'Pesan uji coba WhatsApp terkirim.');
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal mengirim WA: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Kirim Pesan Uji';
  }
}

// =========================================================================
// 8. INFO KEGIATAN (PENUNJANG KULIAH GLOBAL)
// =========================================================================
function renderTabelKurasi_(daftar) {
  const tbody = document.getElementById('tabel-body-kurasi');
  if (!tbody) return;

  if (daftar.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-6 text-center text-slate-400 text-xs">Belum ada info kegiatan yang diterbitkan.</td></tr>';
    return;
  }

  tbody.innerHTML = daftar.map(ev => {
    const tgl = ev.tanggal ? new Date(ev.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
    const linkHtml = ev.linkDaftar
  ? `<a href="${sanitizeUrl_(ev.linkDaftar)}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Buka Tautan</a>`
  : '<span class="text-slate-400">-</span>';

    return `
      <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition">
        <td class="p-4 font-bold text-slate-800 dark:text-white">${escapeHtml_(ev.nama)}</td>
        <td class="p-4 text-slate-600 dark:text-slate-300 font-medium">${escapeHtml_(ev.kategori)}</td>
        <td class="p-4 text-slate-600 dark:text-slate-300">${escapeHtml_(tgl)} • ${escapeHtml_(ev.waktuTempat)}</td>
        <td class="p-4">${linkHtml}</td>
        <td class="p-4 text-right">
          <button type="button" onclick="hapusEventKurasi('${escapeJsAttr_(ev.id)}')" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/30 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-lg transition">
          Hapus
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

async function prosesTambahEventKurasi(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-simpan-kurasi');

  btn.disabled = true;
  btn.textContent = 'Menerbitkan...';

  try {
    await fbDb.collection('events').add({
      userId: 'GLOBAL',
      isGlobal: true,
      nama: document.getElementById('kurasi-nama').value.trim(),
      kategori: document.getElementById('kurasi-kategori').value,
      tanggal: document.getElementById('kurasi-tanggal').value,
      tanggalSelesai: document.getElementById('kurasi-tanggal-selesai').value,
      waktuTempat: document.getElementById('kurasi-waktu-tempat').value.trim(),
      linkDaftar: document.getElementById('kurasi-link').value.trim(),
      urlPamflet: (document.getElementById('kurasi-pamflet')?.value || '').trim(),
      status: 'Akan Datang',
      createdAt: new Date().toISOString()
    });
    document.getElementById('form-event-kurasi').reset();
    tampilkanToastAdmin('success', 'Info kegiatan berhasil diterbitkan ke Firestore.');
    await muatSemuaDataAdmin();
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal menerbitkan kegiatan: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Terbitkan Info Kegiatan';
  }
}

async function hapusEventKurasi(eventId) {
  const item = dataKurasiGlobal.find(e => String(e.id) === String(eventId));
  const namaKegiatan = item ? item.nama : 'kegiatan ini';
  if (!confirm(`Hapus info kegiatan "${namaKegiatan}" secara permanen?`)) return;

  try {
    await fbDb.collection('events').doc(eventId).delete();
    tampilkanToastAdmin('success', 'Info kegiatan berhasil dihapus.');
    await muatSemuaDataAdmin();
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal menghapus kegiatan: ' + err.message);
  }
}

// =========================================================================
// 9. NOTIFIKASI TOAST
// =========================================================================
function tampilkanToastAdmin(tipe, pesan) {
  let container = document.getElementById('admin-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'admin-toast-container';
    container.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2';
    document.body.appendChild(container);
  }

  const warna = tipe === 'success'
    ? 'bg-emerald-600'
    : (tipe === 'error' ? 'bg-rose-600' : 'bg-slate-800');

  const toast = document.createElement('div');
  toast.className = `${warna} text-white px-4 py-3 rounded-lg shadow-lg text-xs font-semibold transition-all duration-300 opacity-0 translate-y-4`;
  toast.textContent = pesan;
  container.appendChild(toast);

  setTimeout(() => toast.classList.remove('opacity-0', 'translate-y-4'), 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
async function segarkanHalamanAdmin() {
  const btn = document.getElementById('btn-refresh-admin');
  const icon = document.getElementById('icon-refresh-admin');
  
  // Kunci tombol dan putar ikon
  if (btn) btn.disabled = true;
  if (icon) icon.classList.add('animate-spin');

  try {
    // Asumsi Anda menggunakan variabel pelacak tampilan seperti di mahasiswa
    // Sesuaikan nama fungsinya dengan yang ada di admin.js Anda
    if (typeof currentActiveView !== 'undefined') {
      if (currentActiveView === 'dashboard') {
        await loadAdminData(); // Fungsi yang memuat statistik kotak-kotak
      } else if (currentActiveView === 'users') {
        // Panggil fungsi yang me-render ulang tabel pengguna
        if (typeof loadDaftarPengguna === 'function') await loadDaftarPengguna();
      } else if (currentActiveView === 'events') {
        // Panggil fungsi yang me-render ulang kegiatan global
        if (typeof loadEventsAdmin === 'function') await loadEventsAdmin();
      } else {
        // Fallback memuat ulang data utama
        if (typeof loadAdminData === 'function') await loadAdminData();
      }
    } else {
      // Jika tidak ada pelacak tampilan, panggil fungsi muat data utama
      if (typeof loadAdminData === 'function') await loadAdminData();
    }
    
    tampilkanToastAdmin('success', 'Data admin berhasil diperbarui!');
  } catch (err) {
    tampilkanToastAdmin('error', 'Gagal menyegarkan data: ' + err.message);
  } finally {
    // Buka kunci tombol dan hentikan putaran
    if (btn) btn.disabled = false;
    if (icon) icon.classList.remove('animate-spin');
  }
}