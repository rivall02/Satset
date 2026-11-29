"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function SatsetToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      mobileOffset={{ bottom: 96, left: 24, right: 24 }}
      toastOptions={{
        /* Toast: warna terbalik dari latar. Galat memakai warna error. */
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-[18px] bg-[var(--color-text)] px-4 py-3.5 text-base font-bold leading-[1.3] text-[var(--color-bg)] shadow-[var(--shadow-lg)]",
          error: "!bg-[var(--color-error)] !text-[var(--color-on-error)]",
          icon: "shrink-0 [&_svg]:size-6",
        },
      }}
    />
  );
}
