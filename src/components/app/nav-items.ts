import {
  IconBookOpen,
  IconCalendarBlank,
  IconChatCircleText,
  IconCheckSquare,
  IconFolder,
  IconGear,
  IconHeartbeat,
  IconHouse,
  IconTrophy,
  IconUser,
  IconUsersThree,
} from "@/components/ui/icons";

/** Menu bersama untuk sidebar desktop dan lembar menu mobile. */
export const menuItems = [
  { label: "Beranda", href: "/app", icon: IconHouse },
  { label: "Tugas", href: "/app/tasks", icon: IconCheckSquare },
  { label: "Jadwal", href: "/app/schedule", icon: IconCalendarBlank },
  { label: "Belajar", href: "/app/courses", icon: IconBookOpen },
  { label: "Dokumen", href: "/app/files", icon: IconFolder },
  { label: "Komunitas", href: "/app/community", icon: IconUsersThree },
  { label: "Kesehatan", href: "/app/fitness", icon: IconHeartbeat },
  { label: "Tanya Satset", href: "/app/ai", icon: IconChatCircleText },
  { label: "Gamifikasi", href: "/app/gamification", icon: IconTrophy },
  { label: "Pengaturan", href: "/app/settings", icon: IconGear },
];

export function isMenuItemActive(pathname: string, href: string) {
  return pathname === href || (href !== "/app" && pathname.startsWith(href + "/"));
}

/** Empat tab bilah bawah. Profil membuka halaman Pengaturan, tempat profil dikelola. */
export const bottomTabs = [
  { label: "Beranda", href: "/app", icon: IconHouse },
  { label: "Tugas", href: "/app/tasks", icon: IconCheckSquare },
  { label: "Jadwal", href: "/app/schedule", icon: IconCalendarBlank },
  { label: "Profil", href: "/app/settings", icon: IconUser },
];

/** Halaman tanpa tab sendiri membuat tab Beranda tetap aktif (catatan di sampul desain) */
export const tabFallbackPaths = ["/app/courses", "/app/notes", "/app/files", "/app/community", "/app/ai", "/app/fitness", "/app/gamification"];
