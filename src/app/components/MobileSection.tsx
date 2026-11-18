import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function MobileSection({ summary, children }: { summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 sm:hidden">
        {summary}<ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} className={`${open ? 'mt-3 block' : 'hidden'} sm:mt-0 sm:block print:block`}>{children}</div>
    </div>
  );
}
