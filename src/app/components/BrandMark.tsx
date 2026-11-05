export function BrandMark({ className = 'h-11 w-11' }: { className?: string }) {
  return <img src="/brandmark.svg" alt="NCR Condominium Monitor" width={64} height={64} className={`shrink-0 ${className}`} />;
}
