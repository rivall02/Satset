import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Satset",
  description: "Cara Satset menggunakan data akun, integrasi Google, materi belajar, dan layanan AI.",
};

export default function PrivacyPage() {
  return (
    <>
      <header>
        <h1 className="type-headline text-text">Kebijakan Privasi Satset</h1>
        <p className="mt-2 text-sm">Berlaku sejak <time dateTime="2026-11-29">29 November 2026</time></p>
        <p className="mt-4">Satset adalah asisten belajar untuk mengelola tugas, jadwal, catatan, dan materi kuliah. Kebijakan ini menjelaskan data yang Satset gunakan saat kamu memakai layanan.</p>
      </header>

      <section>
        <h2>Akun dan data belajar</h2>
        <p>Saat kamu membuat akun, Satset menyimpan nama dan email. Jika kamu memakai kata sandi, Satset menyimpan bentuk hash-nya. Satset juga menyimpan data yang kamu masukkan atau hasilkan, seperti profil, sesi belajar, tugas, jadwal, catatan, dokumen, pengaturan, progres, dan postingan komunitas.</p>
        <p>Satset menggunakan data tersebut untuk mengelola akun, menyimpan pekerjaanmu, menampilkan pengingat dan progres, dan menjalankan fitur yang kamu gunakan. Cookie sesi digunakan untuk menjaga status masuk. Log teknis membantu menjaga layanan dan menelusuri galat.</p>
      </section>

      <section>
        <h2>Masuk dengan Google, Classroom, dan Drive</h2>
        <p>Jika kamu masuk dengan Google, Satset dapat menerima ID akun Google, nama, email, dan foto profil untuk mengenali akun dan menampilkan profilmu. Layar persetujuan Google menampilkan izin yang diminta.</p>
        <ul className="mt-3">
          <li><strong>Google Classroom.</strong> Dengan izin yang diberikan, Satset membaca informasi kelas, tugas, status kiriman, dan materi yang diperlukan untuk menyinkronkannya ke Tugas dan Belajar. Data yang diimpor dapat mencakup judul, deskripsi, tenggat, status, serta tautan tugas dan materi.</li>
          <li><strong>Google Drive.</strong> Jika akses tersedia, Satset dapat menyimpan dan membaca file yang diunggah melalui Satset sesuai izin yang diberikan. Satset menggunakan penyimpanan layanan jika Drive tidak tersedia.</li>
          <li><strong>Sinkronisasi.</strong> Satset menyimpan token akses dan, jika diberikan, token penyegaran di server untuk menjalankan fungsi yang kamu izinkan, termasuk sinkronisasi terjadwal.</li>
        </ul>
        <p className="mt-3">Satset menggunakan data Google untuk menyediakan fungsi yang dijelaskan di sini. Satset tidak menjual data Google atau menggunakannya untuk periklanan.</p>
      </section>

      <section>
        <h2>Pemrosesan AI, Strava, dan penyimpanan</h2>
        <p>Untuk jawaban chat, ringkasan, kuis, saran belajar, atau pembacaan jadwal, Satset dapat mengirim pertanyaan, teks materi, foto jadwal, atau konteks belajar yang relevan ke penyedia AI yang dikonfigurasi, seperti Google Gemini, Groq, atau Xiaomi MiMo. Konteks tersebut dapat memuat tugas hasil sinkronisasi Classroom. Satset menggunakan hasil pemrosesan untuk menampilkan jawaban atau saran di layanan.</p>
        <p>Jika kamu menyambungkan Strava, Satset menggunakan aktivitas yang kamu izinkan, seperti jenis olahraga, waktu, dan durasi, untuk riwayat, statistik, dan progres. Penyedia hosting, basis data dan penyimpanan memproses data untuk menjalankan layanan dan menyimpan berkas.</p>
      </section>

      <section>
        <h2>Konten yang dibagikan</h2>
        <p>Postingan komunitas, cuplikan catatan yang kamu jadikan publik, serta nama tampilan dan progres pada peringkat dapat dilihat pengguna lain melalui fitur terkait. Sebelum berbagi, pastikan kamu memiliki izin untuk menampilkan materi dan informasi orang lain.</p>
      </section>

      <section id="kontak">
        <h2>Penyimpanan, penghapusan, dan kontak</h2>
        <p>Satset menyimpan data selama diperlukan untuk menjalankan akun dan fitur terkait, menangani permintaan pengguna, atau memenuhi kewajiban hukum. Beberapa data teknis atau cadangan dapat tetap tersimpan selama diperlukan untuk tujuan tersebut.</p>
        <p>Kamu dapat mencabut izin Satset di <a href="https://myaccount.google.com/connections">pengaturan koneksi Akun Google</a> untuk menghentikan akses berikutnya. Untuk salinan data yang sudah diimpor, ajukan permintaan penghapusan ke Satset. Berkas pada Drive juga bisa kamu kelola langsung dari Drive.</p>
        <p>Untuk pertanyaan privasi atau permintaan akses, koreksi, dan penghapusan akun atau data, email <a className="[overflow-wrap:anywhere]" href="mailto:rivaldoravaelroring@gmail.com">rivaldoravaelroring@gmail.com</a>. Cantumkan email akun Satset dan data yang ingin kamu akses, koreksi, atau hapus. Satset dapat meminta verifikasi kepemilikan akun sebelum memproses permintaan.</p>
      </section>
    </>
  );
}
