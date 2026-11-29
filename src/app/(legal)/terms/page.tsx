import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Ketentuan Layanan | Satset",
  description: "Ketentuan penggunaan akun, materi belajar, dan integrasi Satset.",
};

export default function TermsPage() {
  return (
    <>
      <header>
        <h1 className="type-headline text-text">Ketentuan Layanan Satset</h1>
        <p className="mt-2 text-sm">Berlaku sejak <time dateTime="2026-11-29">29 November 2026</time></p>
        <p className="mt-4">Ketentuan ini berlaku saat kamu menggunakan Satset untuk mengelola tugas, jadwal, catatan, dan materi kuliah.</p>
      </header>

      <section>
        <h2>Akun dan penggunaan layanan</h2>
        <p>Gunakan akunmu sendiri dan jaga aksesnya. Gunakan Satset sesuai hukum dan aturan kampus yang berlaku. Jangan mengakses akun orang lain, mengambil data tanpa izin, mengganggu layanan, atau memakai komunitas untuk melecehkan pengguna lain.</p>
      </section>

      <section>
        <h2>Materi dan komunitas</h2>
        <p>Kamu tetap memiliki hak atas kontenmu. Saat menggunakan Satset, kamu mengizinkan Satset menyimpan, memproses, dan menampilkan konten untuk menjalankan fitur yang kamu pilih. Unggah atau bagikan materi hanya jika kamu memiliki hak atau izin yang diperlukan, termasuk untuk materi dari Classroom atau Drive.</p>
      </section>

      <section>
        <h2>Integrasi dan hasil AI</h2>
        <p>Saat menyetujui integrasi Google atau Strava, kamu juga tunduk pada ketentuan penyedia tersebut. Periksa izin yang ditampilkan saat menghubungkan akun. Penggunaan data dijelaskan dalam <Link href="/privacy">Kebijakan Privasi Satset</Link>.</p>
        <p>Periksa kembali ringkasan, kuis, saran, dan jadwal yang dihasilkan AI sebelum memakainya untuk tugas atau keputusan akademik. Gunakan sumber resmi kampus untuk memastikan tenggat, nilai, dan jadwal.</p>
      </section>

      <section>
        <h2>Ketersediaan dan perubahan</h2>
        <p>Fitur dapat berubah dan ketersediaannya dapat bergantung pada penyedia pihak ketiga. Simpan salinan materi pentingmu. Ketentuan terbaru akan ditampilkan di halaman ini dengan tanggal berlakunya.</p>
      </section>

      <section>
        <h2>Hubungi Satset</h2>
        <p>Untuk pertanyaan tentang layanan atau permintaan terkait akun, lihat <Link href="/privacy#kontak">kontak Satset</Link>. Hak yang kamu miliki berdasarkan hukum yang berlaku tetap berlaku.</p>
      </section>
    </>
  );
}
