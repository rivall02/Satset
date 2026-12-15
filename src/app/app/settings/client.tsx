"use client";

import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useState, type ReactNode } from "react";
import { logout, updateUserProfile, updateUserSettings } from "@/lib/actions";
import { toast } from "sonner";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Tabs } from "@/components/ui/filters";
import { Input, Select, Toggle } from "@/components/ui/form";
import { PageShell } from "@/components/ui/page-shell";

interface SettingsProfile {
  id: string;
  name: string | null;
  email: string | null;
  university: string | null;
  major: string | null;
  language: string;
  timeFormat: string;
  timezone: string;
  privacyProfile: string;
  notificationSettings: any;
  profileImageUrl: string | null;
  role: string;
  subscriptionPlan: string;
}

interface Integrations {
  googleClassroom: boolean;
  googleDrive: boolean;
  strava: boolean;
}

export default function SettingsClient({
  initialProfile,
  integrations,
}: {
  initialProfile: SettingsProfile;
  integrations: Integrations;
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [university, setUniversity] = useState(initialProfile?.university || "");
  const [major, setMajor] = useState(initialProfile?.major || "");
  const [displayName, setDisplayName] = useState(initialProfile?.name || "");

  // Settings state
  const [language, setLanguage] = useState(initialProfile?.language || "id");
  const [timeFormat, setTimeFormat] = useState(initialProfile?.timeFormat || "24h");
  const [timezone, setTimezone] = useState(initialProfile?.timezone || "Asia/Jakarta");
  const [privacyProfile, setPrivacyProfile] = useState(initialProfile?.privacyProfile || "private");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailDigest, setEmailDigest] = useState("daily");

  useEffect(() => {
    setMounted(true);
    if (initialProfile?.notificationSettings) {
      const settings = initialProfile.notificationSettings as any;
      setNotificationsEnabled(settings.push !== false);
      setEmailDigest(settings.emailDigest || "daily");
    }
  }, [initialProfile]);

  const handleSaveProfile = async () => {
    try {
      await updateUserProfile({ university, major });
      if (displayName !== initialProfile.name) {
        await updateUserSettings({ name: displayName });
      }
      setIsEditingProfile(false);
      toast.success("Profil berhasil disimpan!");
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan profil.");
    }
  };

  const handleSaveSettings = async (section: string) => {
    try {
      await updateUserSettings({
        language,
        timeFormat,
        timezone,
        privacyProfile,
        notificationSettings: {
          push: notificationsEnabled,
          emailDigest,
        },
      });
      toast.success(`Pengaturan ${section} berhasil disimpan!`);
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan pengaturan.");
    }
  };

  const kv = (k: string, v: string) => (
    <div className="flex items-baseline justify-between gap-3">
      <span className="t-label text-text-secondary">{k}</span>
      <span className="t-title min-w-0 break-words text-right">{v}</span>
    </div>
  );
  const links = [
    { key: "googleClassroom" as const, name: "Google Classroom" },
    { key: "googleDrive" as const, name: "Google Drive" },
    { key: "strava" as const, name: "Strava" },
  ];

  return (
    <PageShell title="Pengaturan" desc="Profil, integrasi, tampilan, dan akun.">
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <Section title="Profil & Akademik">
          {isEditingProfile ? (
            <>
              <Input label="Nama tampilan" placeholder="Namamu" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              <Input label="Universitas atau sekolah" placeholder="Misal: Universitas Indonesia" value={university} onChange={(e) => setUniversity(e.target.value)} />
              <Input label="Jurusan" placeholder="Misal: Ilmu Komputer" value={major} onChange={(e) => setMajor(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsEditingProfile(false)}>Batal</Button>
                <Button onClick={handleSaveProfile}>Simpan</Button>
              </div>
            </>
          ) : (
            <>
              {kv("Nama tampilan", displayName || "Pengguna")}
              {kv("Email", initialProfile?.email || "-")}
              {kv("Universitas", university || "Belum diatur")}
              {kv("Jurusan", major || "Belum diatur")}
              <Button variant="secondary" className="w-full" onClick={() => setIsEditingProfile(true)}>Edit Profil</Button>
            </>
          )}
        </Section>

        <Section title="Integrasi">
          {links.map((item) => {
            const connected = integrations[item.key];
            return (
              <div key={item.key} className="flex items-center gap-3 rounded-sm bg-bg p-3">
                <div className="min-w-0 flex-1">
                  <p className="t-title">{item.name}</p>
                  <p className={cn("t-label", connected ? "text-success-text" : "text-text-secondary")}>{connected ? "Terhubung" : "Belum terhubung"}</p>
                </div>
                <Button variant={connected ? "ghost" : "secondary"}>{connected ? "Putuskan" : "Hubungkan"}</Button>
              </div>
            );
          })}
        </Section>

        <Section title="Tampilan">
          {mounted && (
            <Tabs
              label="Tema"
              className="w-full [&>button]:flex-1"
              value={(theme as "light" | "dark" | "system") || "system"}
              onChange={(t) => setTheme(t)}
              options={[{ value: "light", label: "Terang" }, { value: "dark", label: "Gelap" }, { value: "system", label: "Sistem" }]}
            />
          )}
          <p className="t-label text-text-secondary">Pilihan Sistem mengikuti tema perangkatmu.</p>
        </Section>

        <Section title="Bahasa & Waktu">
          <Select label="Bahasa" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="id">Indonesia</option>
            <option value="en">English</option>
          </Select>
          <Select label="Format jam" value={timeFormat} onChange={(e) => setTimeFormat(e.target.value)}>
            <option value="24h">24 jam</option>
            <option value="12h">12 jam</option>
          </Select>
          <Select label="Zona waktu" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
            <option value="Asia/Jakarta">WIB (Jakarta)</option>
            <option value="Asia/Makassar">WITA (Makassar)</option>
            <option value="Asia/Jayapura">WIT (Jayapura)</option>
          </Select>
          <Button variant="secondary" className="w-full" onClick={() => handleSaveSettings("Bahasa & Waktu")}>Simpan</Button>
        </Section>

        <Section title="Notifikasi">
          <div className="flex items-center justify-between gap-3">
            <span className="t-title">Notifikasi push</span>
            <Toggle checked={notificationsEnabled} onChange={setNotificationsEnabled} label="Notifikasi push" />
          </div>
          <Select label="Email digest" value={emailDigest} onChange={(e) => setEmailDigest(e.target.value)}>
            <option value="off">Mati</option>
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
          </Select>
          <Button variant="secondary" className="w-full" onClick={() => handleSaveSettings("Notifikasi")}>Simpan</Button>
        </Section>

        <Section title="Privasi">
          <Select label="Visibilitas profil" value={privacyProfile} onChange={(e) => setPrivacyProfile(e.target.value)}>
            <option value="private">Privat</option>
            <option value="public">Publik</option>
          </Select>
          <Button variant="secondary" className="w-full" onClick={() => handleSaveSettings("Privasi")}>Simpan</Button>
        </Section>

        <Section title="Akun">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="t-label text-text-secondary">Paket aktif</p>
              <p className="t-title">{initialProfile?.subscriptionPlan === "PRO" ? "Pro" : "Dasar"}</p>
            </div>
            <ButtonLink href="/app/settings/billing" variant="ghost">Lihat Paket</ButtonLink>
          </div>
          <form action={logout}>
            <Button type="submit" variant="danger" className="w-full">Keluar dari Semua Perangkat</Button>
          </form>
        </Section>

        <Section title="Tentang Satset">
          <p className="t-title">Satset v0.1.0</p>
          <p className="t-label text-text-secondary">Tugas dan Jadwal tersedia. Ujian dan Target dalam rencana pengembangan.</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/privacy" variant="ghost">Kebijakan Privasi</ButtonLink>
            <ButtonLink href="/terms" variant="ghost">Ketentuan Layanan</ButtonLink>
            <a href="#" className={buttonClass("ghost")}>Kirim Masukan</a>
            {initialProfile?.role === "ADMIN" && <ButtonLink href="/admin" variant="ghost">Admin</ButtonLink>}
          </div>
        </Section>
      </div>
    </PageShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5"
    >
      <h2 className="t-headline">{title}</h2>
      {children}
    </motion.section>
  );
}
