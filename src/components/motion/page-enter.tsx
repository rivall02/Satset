"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP);

/**
 * Masuk halaman: blok-blok utama naik bergantian.
 * Gaya sementara dibersihkan setelah selesai, supaya elemen "fixed" di dalam halaman tidak terganggu.
 */
export function PageEnter({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const page = root.current?.firstElementChild;
        if (!page) return;
        const blocks = page.children.length > 1 ? Array.from(page.children) : [page];
        gsap.from(blocks, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
        });
      });
    },
    { scope: root }
  );

  return <div ref={root}>{children}</div>;
}
