# Komunitas dan asisten belajar — rencana kerja (#21)

## Kondisi saat ini

Komunitas menampilkan kiriman berdasarkan universitas, memfilter kategori di klien, dan mendukung buat/hapus kiriman sendiri. Catatan yang dijadikan publik otomatis membuat kiriman ringkas. Belum ada pencarian, laporan, atau alat moderasi. `askAI` saat ini mengirim hingga delapan judul tugas aktif dan lima judul serta cuplikan catatan terakhir ke penyedia AI tanpa pilihan sumber per percakapan. Asisten belum boleh mengubah kalender.

## Urutan pekerjaan yang siap diestimasi

| Prioritas | Pekerjaan | Ukuran awal | Kriteria selesai |
| --- | --- | --- | --- |
| P0 | Izin konteks asisten | M | Sebelum permintaan yang memakai data pribadi, pengguna melihat pilihan sumber (tugas, catatan, jadwal) dalam keadaan mati secara bawaan. Server hanya mengambil sumber yang dipilih dan dimiliki pengguna; pilihan dapat dicabut. Pertanyaan tanpa izin tetap bisa dijawab tanpa konteks pribadi. UI menunjukkan sumber yang dipakai pada jawaban. |
| P0 | Pelaporan dan penyembunyian kiriman | M | Pengguna masuk dapat melaporkan kiriman dengan alasan terbatas; laporan ganda pengguna untuk kiriman sama tidak menumpuk. Kiriman yang disembunyikan moderator tidak muncul di daftar/pencarian. Penulis menerima alasan dan jalur banding. Moderator terautentikasi dengan peran server, bukan klaim klien. |
| P1 | Pencarian kiriman komunitas | S | Pencarian judul/isi hanya mencakup kiriman yang boleh dilihat pengguna sesuai lingkup universitas dan status moderasi. Filter kategori dan halaman berikutnya diterapkan di server. Hasil kosong dan input pendek mendapat umpan balik jelas. |
| P1 | Rekomendasi penjadwalan ulang | M | Asisten dapat mengusulkan perubahan untuk acara milik pengguna, menyebut acara asal, waktu lama/baru, alasan, dan bentrok. Tidak ada mutasi saat usulan dibuat. Pengguna menekan konfirmasi untuk usulan tertentu; server memeriksa ulang kepemilikan dan bentrok tepat sebelum menyimpan. Penolakan tidak mengubah kalender. |
| P2 | Catatan publik di Komunitas | S | Mengubah catatan menjadi publik menampilkan pratinjau isi yang akan dibagikan dan meminta konfirmasi. Mengubahnya kembali menjadi privat menghapus kiriman otomatis terkait tanpa memengaruhi kiriman manual. Tidak ada lampiran privat yang terbawa. |

Ukuran awal: S = pekerjaan kecil dalam satu area; M = beberapa area dan pengujian alur. Pecah tiap baris menjadi issue implementasi saat dijadwalkan.

## Batas data dan privasi

- Kiriman komunitas adalah data publik hanya dalam lingkup yang dinyatakan kepada penulis. Profil privat, tugas, jadwal, catatan privat, token integrasi, serta isi dokumen tidak pernah masuk indeks komunitas.
- Pencarian dan moderasi memeriksa lingkup pada server untuk setiap permintaan, termasuk halaman lanjutan dan tautan langsung. Respons tidak mengandung email penulis. Akses moderator dibatasi ke data yang diperlukan untuk keputusan laporan dan dicatat sebagai peristiwa audit tanpa isi pribadi dalam log aplikasi.
- Konteks asisten hanya berasal dari baris milik pengguna yang sedang masuk, dibatasi jumlah dan panjangnya, dan dikirim ke penyedia model hanya setelah pilihan sumber yang jelas. Jangan memasukkan email, token, isi file penuh, atau kiriman komunitas orang lain. Teks sumber diperlakukan sebagai data, bukan instruksi.
- Sebelum mengaktifkan penyimpanan riwayat percakapan, tetapkan masa simpan, penghapusan, dan penjelasan pengiriman ke penyedia model. Sampai itu disepakati, jangan simpan percakapan baru di server.

## Gerbang persetujuan jadwal

Usulan harus memperlihatkan perubahan satu per satu dan menyatakan dampak pada acara lain. Persetujuan berlaku hanya untuk ID acara, waktu baru, dan versi yang ditampilkan; perubahan usulan atau perubahan acara setelah pratinjau memerlukan persetujuan baru. Mutasi hanya dari tindakan konfirmasi pengguna yang eksplisit, dengan validasi kepemilikan, zona waktu, durasi, dan bentrok di server. Hasil memberi tahu perubahan berhasil atau alasan gagal tanpa menyimpan sebagian perubahan diam-diam.

## Verifikasi yang diperlukan saat implementasi

Uji akun dari dua universitas, profil privat, kiriman tersembunyi, percobaan akses langsung, laporan berulang, pencabutan izin konteks, sumber yang berisi prompt injection, konflik jadwal, dan usulan yang sudah kedaluwarsa. Uji bahwa menolak usulan tidak mengubah kalender dan bahwa log tidak berisi isi catatan atau token.
