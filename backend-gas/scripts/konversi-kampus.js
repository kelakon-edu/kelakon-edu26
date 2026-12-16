const fs = require('fs');
const path = require('path');

const OUTPUT_PATH = path.join(__dirname, '..', 'frontend', 'data', 'kampus-indonesia.json');
const CSV_PATH = path.join(__dirname, 'pt-raw.csv');
const JSON_PATH = path.join(__dirname, 'pt-raw.json');

const MAP_PROVINSI = {
  'aceh': 'Aceh',
  'nanggroe aceh darussalam': 'Aceh',
  'sumatera utara': 'Sumatera Utara',
  'sumatera barat': 'Sumatera Barat',
  'riau': 'Riau',
  'kepulauan riau': 'Kepulauan Riau',
  'kep riau': 'Kepulauan Riau',
  'jambi': 'Jambi',
  'sumatera selatan': 'Sumatera Selatan',
  'kepulauan bangka belitung': 'Kepulauan Bangka Belitung',
  'bangka belitung': 'Kepulauan Bangka Belitung',
  'kep bangka belitung': 'Kepulauan Bangka Belitung',
  'bengkulu': 'Bengkulu',
  'lampung': 'Lampung',
  'dki jakarta': 'DKI Jakarta',
  'daerah khusus ibukota jakarta': 'DKI Jakarta',
  'jakarta': 'DKI Jakarta',
  'jawa barat': 'Jawa Barat',
  'banten': 'Banten',
  'jawa tengah': 'Jawa Tengah',
  'di yogyakarta': 'DI Yogyakarta',
  'daerah istimewa yogyakarta': 'DI Yogyakarta',
  'yogyakarta': 'DI Yogyakarta',
  'jawa timur': 'Jawa Timur',
  'bali': 'Bali',
  'nusa tenggara barat': 'Nusa Tenggara Barat',
  'ntb': 'Nusa Tenggara Barat',
  'nusa tenggara timur': 'Nusa Tenggara Timur',
  'ntt': 'Nusa Tenggara Timur',
  'kalimantan barat': 'Kalimantan Barat',
  'kalimantan tengah': 'Kalimantan Tengah',
  'kalimantan selatan': 'Kalimantan Selatan',
  'kalimantan timur': 'Kalimantan Timur',
  'kalimantan utara': 'Kalimantan Utara',
  'sulawesi utara': 'Sulawesi Utara',
  'gorontalo': 'Gorontalo',
  'sulawesi tengah': 'Sulawesi Tengah',
  'sulawesi barat': 'Sulawesi Barat',
  'sulawesi selatan': 'Sulawesi Selatan',
  'sulawesi tenggara': 'Sulawesi Tenggara',
  'maluku': 'Maluku',
  'maluku utara': 'Maluku Utara',
  'papua': 'Papua',
  'papua barat': 'Papua Barat',
  'papua selatan': 'Papua Selatan',
  'papua tengah': 'Papua Tengah',
  'papua pegunungan': 'Papua Pegunungan',
  'papua barat daya': 'Papua Barat Daya'
};

function normalisasiProvinsi(raw) {
  if (!raw) return null;
  const bersih = String(raw)
    .toLowerCase()
    .replace(/^prop\.?\s*/i, '')
    .replace(/^provinsi\s*/i, '')
    .replace(/\./g, '')
    .replace(/\s*\(.*?\)\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return MAP_PROVINSI[bersih] || null;
}

function parseCsvBaris(line, sep) {
  const hasil = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === sep && !inQuotes) {
      hasil.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  hasil.push(cur.trim());
  return hasil;
}

function bacaDataMentah() {
  if (fs.existsSync(JSON_PATH)) {
    const raw = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    const list = Array.isArray(raw) ? raw : (raw.data || raw.records || []);
    return list.map(item => ({
      nama: item.nama_pt || item.nama || item.perguruan_tinggi || item.Nama || item['Nama PT'] || '',
      provinsi: item.provinsi || item.nama_provinsi || item.Provinsi || item['Nama Provinsi'] || '',
      singkatan: item.singkatan || item.Singkatan || ''
    }));
  }

  if (fs.existsSync(CSV_PATH)) {
    const isi = fs.readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '');
    const baris = isi.split(/\r?\n/).filter(b => b.trim());
    if (baris.length < 2) return [];
    const sep = baris[0].includes(';') ? ';' : ',';
    const headers = parseCsvBaris(baris[0], sep).map(h => h.toLowerCase());
    const idxNama = headers.findIndex(h => h.includes('nama') && (h.includes('pt') || h.includes('perguruan') || h === 'nama'));
    const idxProv = headers.findIndex(h => h.includes('provinsi'));
    const idxSingkat = headers.findIndex(h => h.includes('singkatan'));

    return baris.slice(1).map(b => {
      const cols = parseCsvBaris(b, sep);
      return {
        nama: idxNama >= 0 ? cols[idxNama] : '',
        provinsi: idxProv >= 0 ? cols[idxProv] : '',
        singkatan: idxSingkat >= 0 ? cols[idxSingkat] : ''
      };
    });
  }

  throw new Error('Letakkan file pt-raw.csv atau pt-raw.json di dalam folder scripts/ terlebih dahulu.');
}

const dataset = fs.existsSync(OUTPUT_PATH)
  ? JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
  : {};

Object.values(MAP_PROVINSI).forEach(prov => {
  if (!dataset[prov]) dataset[prov] = [];
});

const dataMentah = bacaDataMentah();
let tambahan = 0;

dataMentah.forEach(item => {
  const prov = normalisasiProvinsi(item.provinsi);
  const nama = String(item.nama || '').replace(/\s+/g, ' ').trim();
  if (!prov || !nama) return;

  const sudahAda = dataset[prov].some(k => k.nama.toLowerCase() === nama.toLowerCase());
  if (!sudahAda) {
    dataset[prov].push({
      nama,
      singkatan: String(item.singkatan || '').trim()
    });
    tambahan++;
  }
});

Object.keys(dataset).forEach(prov => {
  dataset[prov].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
});

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(dataset, null, 2), 'utf8');
const total = Object.values(dataset).reduce((acc, arr) => acc + arr.length, 0);
console.log(`Selesai! Ditambahkan \${tambahan} kampus baru. Total sekarang: \${total} perguruan tinggi di 38 provinsi.`);