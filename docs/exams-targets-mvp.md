# MVP Ujian dan Target (#20)

## Status produk

Tugas, jadwal, modul, catatan, dokumen, flashcard, kuis harian, dan latihan fokus sudah ada. Belum ada data atau layar khusus untuk Ujian dan Target. Kuis dari materi adalah latihan yang dihasilkan saat diminta, belum bank soal ujian. Seluruh teks produk perlu menyebut Ujian dan Target sebagai rencana sampai pekerjaan di bawah dirilis.

## Lingkup MVP

**Ujian.** Pengguna dapat membuat, mengubah, dan menghapus ujian dengan nama, tanggal/waktu, modul opsional, dan catatan. Satu ujian milik satu pengguna dan satu sesi belajar. Halaman ujian mengurutkan yang akan datang, menandai yang lewat, dan menghubungkan ke modul, catatan, serta dokumen milik pengguna yang sama. Tidak ada penilaian otomatis pada MVP.

**Target.** Pengguna dapat membuat target sederhana berupa jumlah sesi belajar atau jumlah tugas selesai sebelum tanggal akhir, memilih modul opsional, melihat kemajuan yang dihitung dari data yang tersimpan, dan menutup target. Target tidak menghitung XP sebagai ukuran kemajuan dan tidak mengubah tugas/jadwal saat dibuat.

**Latihan dari materi.** Tombol kuis dari materi tetap menjadi latihan sesuai permintaan. Hasil latihan perlu menyimpan referensi dokumen asal, waktu, jumlah soal, dan skor sebelum dipakai dalam kemajuan belajar. Flashcard ditautkan ke modul yang sama; tidak ada pembagian otomatis catatan privat ke komunitas atau penyedia AI.

**Pengingat dan jadwal.** Pengingat pertama memakai tampilan dalam aplikasi untuk ujian dekat dan target menjelang batas; email/push masuk pekerjaan lanjutan. Asisten boleh mengusulkan blok belajar untuk ujian, tetapi pengguna melihat waktu dan bentroknya lalu menyetujui tiap perubahan sebelum acara disimpan.

## Urutan pekerjaan

| Prioritas | Pekerjaan | Ukuran awal | Kriteria penerimaan |
| --- | --- | --- | --- |
| P0 | Model Ujian dan Target | M | Migrasi menambah kepemilikan `userId`, `sessionId`, dan `courseId` opsional; indeks untuk daftar per pengguna/sesi/tanggal; relasi modul dicek milik pengguna yang sama; penghapusan sesi mengikuti perilaku data sesi saat ini. |
| P0 | CRUD dan daftar Ujian | M | Form memvalidasi nama dan tanggal; daftar menampilkan ujian aktif/lewat pada zona waktu pilihan; tautan materi hanya dari modul milik pengguna; akun lain tidak dapat baca/ubah/hapus lewat server action. |
| P0 | CRUD dan progres Target | M | Target memiliki satu metrik dan tanggal akhir; nilai awal, progres, dan batas dihitung server dari tugas/sesi terkait; perubahan data sumber memperbarui progres; target selesai tidak lagi bertambah. |
| P1 | Tautan latihan materi | M | Kuis menyebut dokumen asal; kegagalan ekstraksi tidak membuat hasil palsu; riwayat dan skor dapat dibuka ulang; soal yang gagal validasi tidak ditampilkan. |
| P1 | Pengingat dalam aplikasi | S | Pengingat ujian/target dapat dibuka dan ditandai terbaca, tidak berulang tanpa batas, serta mengikuti sesi aktif. |
| P2 | Usulan blok belajar | M | Pratinjau menunjukkan tanggal, jam, sumber ujian, dan bentrok; menolak tidak menulis data; konfirmasi memeriksa ulang kepemilikan dan bentrok tepat sebelum membuat acara. |

S = satu area kecil; M = beberapa lapis aplikasi serta pengujian. Setiap baris menjadi issue implementasi tersendiri saat prioritas disetujui.

## Batas data dan keputusan

- Ujian, Target, progres, dan hubungan materi bersifat privat. Semua query dan mutasi wajib dibatasi pengguna yang masuk serta sesi aktif. ID modul/dokumen dari klien tidak dipercaya tanpa pemeriksaan kepemilikan.
- Kuis atau ringkasan yang memakai penyedia AI mengikuti izin konteks pengguna; isi dokumen tidak masuk log. Soal hasil AI perlu validasi struktur dan kunci jawaban sebelum disajikan.
- Membuat Ujian/Target tidak otomatis membuat acara kalender atau pengingat eksternal. Perubahan jadwal memerlukan tindakan konfirmasi eksplisit atas pratinjau yang masih berlaku.
- Harga paket, halaman fitur, dan copy pemasaran tidak boleh mengklaim Ujian atau Target aktif sebelum alur CRUD dan kontrol akses lulus uji.

## Uji penerimaan lintas fitur

Gunakan dua akun dan dua sesi: uji isolasi data, pergantian sesi, modul yang dihapus, zona waktu di tepi hari, target yang melewati tenggat, tugas selesai yang dibatalkan, duplikasi pengingat, soal AI rusak, dan bentrok jadwal. Uji keyboard dan layar sempit untuk semua form, serta tampilan kosong, gagal, dan berhasil. Uji migrasi pada salinan staging sebelum rilis.
