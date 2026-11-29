"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function SatsetToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="top-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        style: {
          background: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-line)",
          borderRadius: "18px",
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
