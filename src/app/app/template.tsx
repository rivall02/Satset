import { PageEnter } from "@/components/motion/page-enter";

/** template.tsx dibuat ulang tiap pindah rute, sehingga animasi masuk selalu berjalan. */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
