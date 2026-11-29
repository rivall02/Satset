/**
 * Logo Satset: ikon dan wordmark.
 * Di bawah 24 px memakai ikon tanpa pulpen. Wordmark berupa teks HTML
 * (Plus Jakarta Sans 500) supaya bentuknya tidak bergantung pada font perangkat,
 * dan warnanya mengikuti warna teks di sekitarnya.
 */
export function SatsetMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={size < 24 ? "/assets/satset/icon-small.svg" : "/assets/satset/icon.svg"}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}

export function SatsetLogo({
  size = 32,
  className = "",
  wordmarkClassName = "text-xl",
}: {
  size?: number;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <SatsetMark size={size} />
      <span className={`font-sans font-medium lowercase leading-none ${wordmarkClassName}`}>satset</span>
    </span>
  );
}
