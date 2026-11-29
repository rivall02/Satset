import {
  Brain,
  CalendarDots,
  CheckSquare,
  Gear,
  GraduationCap,
  House,
  Sneaker,
  Trophy,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react";

/** Sembilan menu: dipakai sidebar desktop dan lembar menu mobile */
export const menuItems = [
  { label: "Beranda", href: "/app", icon: House },
  { label: "Tugas", href: "/app/tasks", icon: CheckSquare },
  { label: "Jadwal", href: "/app/schedule", icon: CalendarDots },
  { label: "Belajar", href: "/app/courses", icon: GraduationCap },
  { label: "Komunitas", href: "/app/community", icon: UsersThree },
  { label: "Kesehatan", href: "/app/fitness", icon: Sneaker },
  { label: "AI", href: "/app/ai", icon: Brain },
  { label: "Gamifikasi", href: "/app/gamification", icon: Trophy },
  { label: "Pengaturan", href: "/app/settings", icon: Gear },
];

/** Empat tab bilah bawah. Profil membuka halaman Pengaturan, tempat profil dikelola. */
export const bottomTabs = [
  { label: "Beranda", href: "/app", icon: House },
  { label: "Tugas", href: "/app/tasks", icon: CheckSquare },
  { label: "Jadwal", href: "/app/schedule", icon: CalendarDots },
  { label: "Profil", href: "/app/settings", icon: UserCircle },
];
