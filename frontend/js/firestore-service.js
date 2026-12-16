// =========================================================================
// JEMBATAN LAYANAN KELAKON.EDU V2 (FIREBASE AUTH, FIRESTORE, DRIVE & CALENDAR)
// =========================================================================

async function ambilInfoAkunGoogle_() {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: 'Bearer ' + googleAccessToken }
  });
  if (!res.ok) {
    throw new Error('Token sesi Google tidak valid atau kedaluwarsa.');
  }
  return await res.json();
}

async function hubungkanFirebaseAuth_() {
  if (!fbAuth || !googleAccessToken) return null;
  try {
    if (fbAuth.currentUser) return fbAuth.currentUser;
    const cred = firebase.auth.GoogleAuthProvider.credential(null, googleAccessToken);
    const userCred = await fbAuth.signInWithCredential(cred);
    return userCred.user;
  } catch (e) {
    console.warn('Info Firebase Auth:', e.message);
    return null;
  }
}

async function buatFolderDrive_(namaFolder, parentId = null) {
  const metadata = {
    name: namaFolder,
    mimeType: 'application/vnd.google-apps.folder'
  };
  if (parentId) metadata.parents = [parentId];

  const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + googleAccessToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });
  if (!res.ok) throw new Error('Gagal membuat folder di Google Drive pribadi.');
  return await res.json();
}

async function uploadBase64KeDrive_(dataUrl, fileName, mimeType, parentId) {
  const base64Data = String(dataUrl).split(',')[1];
  const byteChars = atob(base64Data);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);

  const boundary = '-------kelakon_boundary_' + Date.now();
  const metadata = { name: fileName, mimeType: mimeType || 'application/octet-stream' };
  if (parentId) metadata.parents = [parentId];

  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelim = `\r\n--${boundary}--`;

  const bodyBlob = new Blob([
    delimiter,
    'Content-Type: application/json; charset=UTF-8\r\n\r\n',
    JSON.stringify(metadata),
    delimiter,
    `Content-Type: ${metadata.mimeType}\r\nContent-Transfer-Encoding: binary\r\n\r\n`,
    byteArray,
    closeDelim
  ], { type: `multipart/related; boundary=${boundary}` });

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + googleAccessToken,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: bodyBlob
  });
  if (!res.ok) throw new Error('Gagal mengunggah berkas ke Google Drive pribadi.');
  return await res.json();
}

async function tanganiLayananV2(action, payload = {}) {
  if (!fbDb) throw new Error('Layanan Firestore belum siap. Muat ulang halaman.');
  const args = Array.isArray(payload.args) ? payload.args : [];

  switch (action) {
    // 1. AUTENTIKASI & PENDAFTARAN PENGGUNA
    case 'inisialisasiAwal': {
  const info = await ambilInfoAkunGoogle_();
  await hubungkanFirebaseAuth_();
  const snap = await fbDb.collection('users').where('email', '==', info.email).limit(1).get();
  if (snap.empty) {
    return { status: 'UNREGISTERED', email: info.email, nama: info.name || '' };
  }
  const doc = snap.docs[0];
  const d = doc.data();
  const statusAkun = String(d.status || 'AKTIF').trim().toUpperCase();

  if (statusAkun === 'NONAKTIF' || statusAkun === 'DITOLAK' || statusAkun === 'BLOCKED') {
    return {
      status: 'BLOCKED',
      message: `Akses akun Anda berstatus ${statusAkun}. Hubungi pengelola Kelakon.edu untuk mengaktifkan kembali.`
    };
  }
  if (statusAkun === 'PENDING') {
    return {
      status: 'PENDING',
      message: 'Pendaftaran Anda sedang dalam proses verifikasi oleh pengelola.'
    };
  }

  return {
    status: 'AKTIF',
    nama: d.nama,
    userData: {
      id: doc.id,
      nama: d.nama,
      email: d.email,
      folderId: d.folderId || '',
      role: d.role || 'USER',
      pin: d.pin || ''
    }
  };
}

    case 'daftarPenggunaSso': {
      const [nama, wa, pin] = args;
      const info = await ambilInfoAkunGoogle_();
      const fbUser = await hubungkanFirebaseAuth_();
      const uid = (fbUser && fbUser.uid) || info.sub || ('USR-' + Date.now());
      const folder = await buatFolderDrive_('Kelakon Workspace');

      const dataUser = {
        id: uid,
        nama: nama,
        email: info.email,
        noWa: wa,
        pin: String(pin),
        folderId: folder.id,
        role: 'USER',
        alamat: '',
        prodi: '',
        fakultas: '',
        provinsi: '',
        universitas: '',
        digestAktif: 'AKTIF',
        jamDigest: '07:00',
        quietHours: '21:00 - 06:00',
        createdAt: new Date().toISOString()
      };

      await fbDb.collection('users').doc(uid).set(dataUser);
      await fbDb.collection('publik').doc('sebaran').set({
     totalUser: firebase.firestore.FieldValue.increment(1),
     updatedAt: new Date().toISOString()
   }, { merge: true }).catch(() => {});
      return { status: 'AKTIF', nama: nama, userData: dataUser };
    }

    // 2. PROFIL PENGGUNA
    case 'getProfilData':
    case 'getProfilUserAktif': {
      const uid = payload.userId || payload.idUser || currentUserId;
      if (!uid) return null;
      const doc = await fbDb.collection('users').doc(uid).get();
      if (!doc.exists) return null;
      const d = doc.data();
      return { ...d, namaLengkap: d.nama, emailPribadi: d.email };
    }

    case 'simpanProfilData': {
   const p = args[0] || {};
   const uid = p.uid || currentUserId;
   const prevSnap = await fbDb.collection('users').doc(uid).get();
   const prevProv = prevSnap.exists ? (prevSnap.data().provinsi || '').trim() : '';
   const newProv = (p.provinsi || '').trim();

   const updateObj = {
     nama: p.nama || '',
     noWa: p.noWa || '',
     alamat: p.alamat || '',
     prodi: p.prodi || '',
     fakultas: p.fakultas || '',
     provinsi: newProv,
     universitas: p.universitas || '',
     digestAktif: p.digestAktif || 'AKTIF',
     jamDigest: p.jamDigest || '07:00',
     quietHours: p.quietHours || '21:00 - 06:00'
   };
   if (p.pinBaru) updateObj.pin = String(p.pinBaru);
   await fbDb.collection('users').doc(uid).update(updateObj);

   if (newProv && newProv !== prevProv) {
     const updateSebaran = {
       provinsi: { [newProv]: firebase.firestore.FieldValue.increment(1) },
       updatedAt: new Date().toISOString()
     };
     if (prevProv) {
       updateSebaran.provinsi[prevProv] = firebase.firestore.FieldValue.increment(-1);
     }
     await fbDb.collection('publik').doc('sebaran').set(updateSebaran, { merge: true }).catch(() => {});
   }

   return { sukses: true, pesan: 'Data profil berhasil disimpan.' };
 }

    // 3. MATA KULIAH & JADWAL
    case 'getMatkulData': {
      const sem = payload.semester || payload.semesterAktif || args[0] || semesterAktif;
      const uid = payload.userId || payload.idUser || args[1] || currentUserId;
      const snap = await fbDb.collection('matkul')
        .where('userId', '==', uid)
        .where('semester', '==', sem)
        .get();
      return snap.docs.map(doc => {
        const d = doc.data();
        return [d.userId, d.idMatkul, d.nama, d.dosen || '', d.jadwal || '', d.sks || '2', d.folderId || '', '', d.ruang || '', d.semester];
      });
    }

    case 'tambahMatkulBaru': {
      const [formData, uidArg, semArg] = args;
      const uid = uidArg || currentUserId;
      const sem = semArg || semesterAktif;
      const idMatkul = 'MK-' + String(Date.now()).slice(-5);
      const parentFolder = (userAktif && userAktif.folderId) ? userAktif.folderId : null;
      const folderMatkul = await buatFolderDrive_(`${idMatkul} - ${formData.nama}`, parentFolder);

      await fbDb.collection('matkul').add({
        userId: uid,
        idMatkul: idMatkul,
        nama: formData.nama,
        dosen: formData.dosen || '',
        sks: formData.sks || '2',
        jadwal: formData.jadwal || '',
        ruang: formData.ruang || '',
        folderId: folderMatkul.id,
        semester: sem,
        createdAt: new Date().toISOString()
      });
      return { status: 'success', message: 'Mata kuliah dan folder Google Drive pribadi berhasil dibuat!' };
    }

    case 'updateJadwalMatkul': {
      const [idMatkul, waktu, ruangan, uidArg] = args;
      const uid = uidArg || currentUserId;
      const snap = await fbDb.collection('matkul')
        .where('userId', '==', uid)
        .where('idMatkul', '==', idMatkul)
        .where('semester', '==', semesterAktif)
        .get();
      for (const doc of snap.docs) {
        await doc.ref.update({ jadwal: waktu, ruang: ruangan });
      }
      return 'Jadwal berhasil diperbarui';
    }

    case 'hapusJadwal': {
      const [idMatkul, uidArg] = args;
      const uid = uidArg || currentUserId;
      const snap = await fbDb.collection('matkul')
        .where('userId', '==', uid)
        .where('idMatkul', '==', idMatkul)
        .where('semester', '==', semesterAktif)
        .get();
      for (const doc of snap.docs) {
        await doc.ref.update({ jadwal: '', ruang: '' });
      }
      return 'Jadwal berhasil dihapus';
    }

    case 'editMatkul': {
  const [idMatkul, formData, uidArg, semArg] = args;
  const uid = uidArg || currentUserId;
  const sem = semArg || semesterAktif;
  const snap = await fbDb.collection('matkul')
    .where('userId', '==', uid)
    .where('idMatkul', '==', idMatkul)
    .where('semester', '==', sem)
    .get();
  for (const doc of snap.docs) {
    await doc.ref.update({
      nama: formData.nama,
      dosen: formData.dosen || '',
      sks: formData.sks || '2',
      jadwal: formData.jadwal || '',
      ruang: formData.ruang || ''
    });
  }
  return 'Data mata kuliah berhasil diperbarui!';
}

case 'hapusMatkul': {
  const [idMatkul, uidArg, semArg] = args;
  const uid = uidArg || currentUserId;
  const sem = semArg || semesterAktif;
  const snap = await fbDb.collection('matkul')
    .where('userId', '==', uid)
    .where('idMatkul', '==', idMatkul)
    .where('semester', '==', sem)
    .get();
  for (const doc of snap.docs) {
    await doc.ref.delete();
  }
  return 'Mata kuliah berhasil dihapus dari daftar!';
}

    // 4. KANBAN TUGAS
    case 'getTaskData': {
      const sem = args[0] || semesterAktif;
      const uid = args[1] || currentUserId;
      const snap = await fbDb.collection('tasks')
        .where('userId', '==', uid)
        .where('semester', '==', sem)
        .get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    case 'tambahTugasManual': {
      const [idMatkul, namaTugas, deadline, semArg, uidArg] = args;
      const uid = uidArg || currentUserId;
      const sem = semArg || semesterAktif;
      const mkRow = (dataMatkulGlobal || []).find(r => r[1] === idMatkul);
      const namaMatkul = mkRow ? mkRow[2] : 'Umum';

      await fbDb.collection('tasks').add({
        userId: uid,
        semester: sem,
        idMatkul: idMatkul || '',
        matkul: namaMatkul,
        nama: namaTugas,
        deadline: deadline || '',
        status: 'To-Do',
        url: '',
        createdAt: new Date().toISOString()
      });
      return 'Tugas berhasil ditambahkan';
    }

    case 'editTugas': {
      const [idTugas, idMatkul, namaTugas, deadline] = args;
      const mkRow = (dataMatkulGlobal || []).find(r => r[1] === idMatkul);
      const namaMatkul = mkRow ? mkRow[2] : 'Umum';
      await fbDb.collection('tasks').doc(idTugas).update({
        idMatkul: idMatkul || '',
        matkul: namaMatkul,
        nama: namaTugas,
        deadline: deadline || ''
      });
      return 'Tugas berhasil diperbarui';
    }

    case 'updateTaskStatus': {
      const [taskId, newStatus] = args;
      await fbDb.collection('tasks').doc(taskId).update({ status: newStatus });
      return 'Status tugas diperbarui';
    }

    case 'hapusTugas': {
      const [taskId] = args;
      await fbDb.collection('tasks').doc(taskId).delete();
      return 'Tugas dihapus';
    }

    // 5. PENUNJANG KULIAH (EVENTS)
    case 'getEventData': {
   const uid = args[0] || currentUserId;
   const [userSnap, globalSnap] = await Promise.all([
     fbDb.collection('events').where('userId', '==', uid).get(),
     fbDb.collection('events').where('userId', '==', 'GLOBAL').get()
   ]);
   const gabungan = new Map();
   globalSnap.docs.forEach(doc => gabungan.set(doc.id, { id: doc.id, isGlobal: true, ...doc.data() }));
   userSnap.docs.forEach(doc => gabungan.set(doc.id, { id: doc.id, ...doc.data() }));
   return Array.from(gabungan.values());
 }

    case 'uploadEvent': {
      const ev = args[0];
      const uid = ev.idUser || currentUserId;
      let urlPamflet = '';
      if (ev.fileData) {
        const parentFolder = (userAktif && userAktif.folderId) ? userAktif.folderId : null;
        const uploaded = await uploadBase64KeDrive_(ev.fileData, ev.fileName, ev.fileMimeType, parentFolder);
        urlPamflet = uploaded.webViewLink || '';
      }
      await fbDb.collection('events').add({
        userId: uid,
        nama: ev.namaEvent,
        kategori: ev.kategori,
        tanggal: ev.tanggal,
        tanggalSelesai: ev.tanggalSelesai || '',
        waktuTempat: ev.waktuTempat,
        linkDaftar: ev.linkDaftar || '',
        urlPamflet: urlPamflet,
        status: 'Akan Datang',
        createdAt: new Date().toISOString()
      });
      return 'Kegiatan dan pamflet berhasil disimpan!';
    }

    case 'editEvent': {
      const [id, nama, waktuTempat, link, status] = args;
      await fbDb.collection('events').doc(id).update({ nama, waktuTempat, linkDaftar: link, status });
      return 'Event diperbarui';
    }

    case 'updateEventStatus': {
      const [id, statusBaru] = args;
      await fbDb.collection('events').doc(id).update({ status: statusBaru });
      return 'Status event diperbarui';
    }

    case 'deleteEvent': {
      const [id] = args;
      await fbDb.collection('events').doc(id).delete();
      return 'Event dihapus';
    }

    // 6. KALENDER AKADEMIK
    case 'getKalenderData': {
      const uid = args[0] || currentUserId;
      const snap = await fbDb.collection('kalender').where('userId', '==', uid).get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    case 'simpanKalenderBaru': {
      const [semester, kegiatan, tanggal, tipe, tglMulai, tglSelesai, uidArg] = args;
      await fbDb.collection('kalender').add({
        userId: uidArg || currentUserId,
        semester,
        kegiatan,
        tanggal,
        tipe,
        tglMulai: tglMulai || '',
        tglSelesai: tglSelesai || ''
      });
      return 'Agenda tersimpan';
    }

    case 'updateKalender': {
      const [id, semester, kegiatan, tanggal, tipe, tglMulai, tglSelesai] = args;
      await fbDb.collection('kalender').doc(id).update({ semester, kegiatan, tanggal, tipe, tglMulai, tglSelesai });
      return 'Agenda diperbarui';
    }

    case 'hapusKalender': {
      const [id] = args;
      await fbDb.collection('kalender').doc(id).delete();
      return 'Agenda dihapus';
    }

    // 7. RINGKASAN DASHBOARD
    case 'getDashboardExtras': {
      const sem = payload.semester || payload.semesterAktif || args[0] || semesterAktif;
      const uid = payload.userId || payload.idUser || args[1] || currentUserId;
      const hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const hariIni = hariList[new Date().getDay()];

      const [mkSnap, tkSnap, evSnap] = await Promise.all([
        fbDb.collection('matkul').where('userId', '==', uid).where('semester', '==', sem).get(),
        fbDb.collection('tasks').where('userId', '==', uid).where('semester', '==', sem).get(),
        fbDb.collection('events').where('userId', '==', uid).get()
      ]);

      const todaySchedule = mkSnap.docs
        .map(d => d.data())
        .filter(m => m.jadwal && m.jadwal.toLowerCase().includes(hariIni.toLowerCase()))
        .map(m => ({ id: m.idMatkul, matkul: m.nama, waktu: m.jadwal, ruangan: m.ruang || '-' }));

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const allTasks = tkSnap.docs.map(d => d.data());
      const urgentTasks = allTasks
        .filter(t => t.status !== 'Selesai' && t.deadline)
        .map(t => {
          const dl = new Date(t.deadline);
          dl.setHours(0, 0, 0, 0);
          const sisaHari = Math.ceil((dl - today) / 86400000);
          return { nama: t.nama, matkul: t.matkul, sisaHari };
        })
        .filter(t => t.sisaHari <= 3);

      const urgentEvents = evSnap.docs
        .map(d => d.data())
        .filter(e => e.status !== 'Selesai' && e.tanggal)
        .map(e => {
          const tgl = new Date(e.tanggal);
          tgl.setHours(0, 0, 0, 0);
          const sisaHari = Math.ceil((tgl - today) / 86400000);
          return { nama: e.nama, kategori: e.kategori, sisaHari };
        })
        .filter(e => e.sisaHari >= 0 && e.sisaHari <= 7);

      return {
        hariIni,
        todaySchedule,
        urgentTasks,
        tugasAktif: allTasks.filter(t => t.status !== 'Selesai').length,
        tugasSelesai: allTasks.filter(t => t.status === 'Selesai').length,
        urgentEvents
      };
    }

    // 8. FILE MANAGER GOOGLE DRIVE PRIBADI & GOOGLE CALENDAR
    case 'getFolderFiles': {
      const [folderId] = args;
      const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,webViewLink)`, {
        headers: { Authorization: 'Bearer ' + googleAccessToken }
      });
      if (!res.ok) throw new Error('Gagal membaca isi folder Google Drive.');
      const json = await res.json();
      return (json.files || []).map(f => ({
        id: f.id,
        name: f.name,
        type: f.mimeType || '',
        url: f.webViewLink || `https://drive.google.com/file/d/${f.id}/view`
      }));
    }

    case 'createNewDoc': {
      const [folderId, docTitle] = args;
      const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + googleAccessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: docTitle,
          mimeType: 'application/vnd.google-apps.document',
          parents: [folderId]
        })
      });
      if (!res.ok) throw new Error('Gagal membuat Google Doc baru.');
      const doc = await res.json();
      return doc.webViewLink || `https://docs.google.com/document/d/${doc.id}/edit`;
    }

    case 'uploadTaskFile': {
      const [formObj] = args;
      let fileUrl = formObj.linkDrive || '';
      if (formObj.fileData) {
        const uploaded = await uploadBase64KeDrive_(formObj.fileData, formObj.fileName, formObj.fileMimeType, formObj.folderId);
        fileUrl = uploaded.webViewLink || '';
      }
      if (formObj.kategori === 'Tugas') {
        const mkRow = (dataMatkulGlobal || []).find(r => r[1] === formObj.idMatkul);
        await fbDb.collection('tasks').add({
          userId: formObj.idUser || currentUserId,
          semester: formObj.semesterAktif || semesterAktif,
          idMatkul: formObj.idMatkul || '',
          matkul: mkRow ? mkRow[2] : 'Umum',
          nama: formObj.namaItem,
          deadline: formObj.deadline || '',
          status: 'To-Do',
          url: fileUrl,
          createdAt: new Date().toISOString()
        });
      }
      return 'Berkas berhasil disimpan ke Google Drive pribadi Anda!';
    }

    case 'cekKuotaDrive': {
  const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota', {
    headers: { Authorization: 'Bearer ' + googleAccessToken }
  });
  if (!res.ok) throw new Error('Gagal memeriksa kapasitas Google Drive.');
  const data = await res.json();
  const q = data.storageQuota || {};
  const terpakaiBytes = Number(q.usage || q.usageInDrive || 0);
  const totalBytes = Number(q.limit || 0);

  const formatUkuran = (bytes) => {
    if (bytes <= 0) return '0 MB';
    if (bytes < 1024 ** 3) return (bytes / (1024 ** 2)).toFixed(2) + ' MB';
    return (bytes / (1024 ** 3)).toFixed(2) + ' GB';
  };

  if (!totalBytes) {
    return {
      batas: false,
      teks: `Terpakai ${formatUkuran(terpakaiBytes)} (Penyimpanan Google Drive tanpa batas)`
    };
  }

  const totalGB = (totalBytes / (1024 ** 3)).toFixed(2);
  const persenRaw = (terpakaiBytes / totalBytes) * 100;
  const persenBar = terpakaiBytes > 0 ? Math.max(2, Math.min(100, Math.round(persenRaw))) : 0;
  const persenLabel = (terpakaiBytes > 0 && persenRaw < 1) ? '< 1' : String(Math.round(persenRaw));

  return {
    batas: true,
    terpakai: formatUkuran(terpakaiBytes),
    total: totalGB,
    persen: persenBar,
    teks: `Terpakai ${formatUkuran(terpakaiBytes)} dari ${totalGB} GB (${persenLabel}%)`
  };
}

    case 'sinkronKeGoogleCalendar': {
      const uid = (typeof args[0] === 'string' && args[0]) ? args[0] : currentUserId;
      if (!uid) throw new Error('ID pengguna tidak ditemukan. Silakan muat ulang halaman.');
      if (!googleAccessToken) throw new Error('Sesi Google tidak ditemukan. Silakan keluar dan masuk kembali.');

      const [tkSnap, evUserSnap, evGlobalSnap, klSnap, userDoc] = await Promise.all([
        fbDb.collection('tasks').where('userId', '==', uid).get(),
        fbDb.collection('events').where('userId', '==', uid).get(),
        fbDb.collection('events').where('userId', '==', 'GLOBAL').get(),
        fbDb.collection('kalender').where('userId', '==', uid).get(),
        fbDb.collection('users').doc(uid).get()
      ]);

      const syncedGlobals = new Set(
        (userDoc.exists && Array.isArray(userDoc.data().syncedGlobalEvents))
          ? userDoc.data().syncedGlobalEvents
          : []
      );
      let adaGlobalBaru = false;
      let jumlahTerkirim = 0;

      const normalisasiTanggalIso_ = (val) => {
        if (!val) return '';
        if (typeof val === 'object' && typeof val.toDate === 'function') {
          return val.toDate().toISOString().slice(0, 10);
        }
        const str = String(val).trim();
        if (!str) return '';
        const cocokIso = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (cocokIso) {
          return `${cocokIso[1]}-${cocokIso[2].padStart(2, '0')}-${cocokIso[3].padStart(2, '0')}`;
        }
        const cocokIndo = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (cocokIndo) {
          return `${cocokIndo[3]}-${cocokIndo[2].padStart(2, '0')}-${cocokIndo[1].padStart(2, '0')}`;
        }
        const parsed = new Date(str);
        return isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
      };

      const tambahHariIso = (tglStr, jumlahHari = 1) => {
        const [y, m, d] = tglStr.split('-').map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d + jumlahHari));
        return dt.toISOString().slice(0, 10);
      };

      const kirimEventGoogle = async (summary, description, startIso, endIsoExclusive) => {
        const resCal = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + googleAccessToken,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            summary,
            description,
            start: { date: startIso },
            end: { date: endIsoExclusive }
          })
        });

        if (!resCal.ok) {
          const errBody = await resCal.json().catch(() => ({}));
          const pesanGoogle = errBody?.error?.message || `HTTP ${resCal.status}`;
          if (resCal.status === 401) {
            throw new Error('Sesi Google telah kedaluwarsa (lebih dari 1 jam). Silakan Keluar lalu Masuk ulang.');
          }
          if (resCal.status === 403) {
            throw new Error('Izin Google Calendar belum diberikan. Silakan Keluar, Masuk ulang, dan pastikan izin Google Calendar dicentang.');
          }
          throw new Error(`Google Calendar menolak sinkronisasi: ${pesanGoogle}`);
        }

        jumlahTerkirim++;
      };

      for (const doc of tkSnap.docs) {
        const t = doc.data();
        const tgl = normalisasiTanggalIso_(t.deadline);
        if (!tgl || t.status === 'Selesai' || t.syncedCalendar) continue;
        await kirimEventGoogle(`[Tugas] ${t.nama} (${t.matkul || 'Umum'})`, 'Tenggat tugas dari Kelakon.edu', tgl, tambahHariIso(tgl, 1));
        await doc.ref.update({ syncedCalendar: true });
      }

      for (const doc of evUserSnap.docs) {
        const ev = doc.data();
        const mulai = normalisasiTanggalIso_(ev.tanggal);
        if (!mulai || ev.status === 'Selesai' || ev.syncedCalendar) continue;
        const selesai = normalisasiTanggalIso_(ev.tanggalSelesai) || mulai;
        await kirimEventGoogle(`[Penunjang] ${ev.nama}`, `${ev.kategori || 'Kegiatan'} • ${ev.waktuTempat || ''}`, mulai, tambahHariIso(selesai, 1));
        await doc.ref.update({ syncedCalendar: true });
      }

      for (const doc of evGlobalSnap.docs) {
        const ev = doc.data();
        const mulai = normalisasiTanggalIso_(ev.tanggal);
        if (!mulai || ev.status === 'Selesai' || syncedGlobals.has(doc.id)) continue;
        const selesai = normalisasiTanggalIso_(ev.tanggalSelesai) || mulai;
        await kirimEventGoogle(`[Rekomendasi] ${ev.nama}`, `${ev.kategori || 'Kegiatan'} • ${ev.waktuTempat || ''}`, mulai, tambahHariIso(selesai, 1));
        syncedGlobals.add(doc.id);
        adaGlobalBaru = true;
      }

      if (adaGlobalBaru) {
        await fbDb.collection('users').doc(uid).update({
          syncedGlobalEvents: Array.from(syncedGlobals)
        }).catch(() => {});
      }

      for (const doc of klSnap.docs) {
        const kl = doc.data();
        const mulai = normalisasiTanggalIso_(kl.tglMulai);
        if (!mulai || kl.syncedCalendar) continue;
        const selesai = normalisasiTanggalIso_(kl.tglSelesai) || mulai;
        await kirimEventGoogle(`[Akademik] ${kl.kegiatan}`, `Kalender Akademik (${kl.semester || ''})`, mulai, tambahHariIso(selesai, 1));
        await doc.ref.update({ syncedCalendar: true });
      }

      return jumlahTerkirim > 0
        ? `${jumlahTerkirim} agenda baru berhasil disinkronkan ke Google Calendar!`
        : `Tidak ada agenda baru untuk disinkronkan (Terbaca: ${klSnap.size} Kalender, ${evUserSnap.size + evGlobalSnap.size} Penunjang, ${tkSnap.size} Tugas).`;
    }

    case 'getPengumumanGlobal': {
      const doc = await fbDb.collection('pengumuman').doc('global').get();
      return doc.exists ? doc.data() : { tampilkan: false };
    }

    // 9. ASISTEN AI TETAP LEWAT KELAKON GATEWAY V2 (AMAN DI SERVER)
    default: {
      const response = await fetch(APP_CONFIG.GATEWAY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, accessToken: googleAccessToken, ...payload })
      });
      const result = await response.json();
      if (result.status === 'error') {
        throw new Error(result.message || result.pesan || 'Terjadi kesalahan pada Gateway.');
      }
      return result;
    }
  }
}