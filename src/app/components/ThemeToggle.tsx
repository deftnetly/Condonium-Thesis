import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from './ui/button';
import { cn } from './ui/utils';

export function ThemeToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const action = dark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <Button type="button" variant="outline" size={compact ? 'icon' : 'sm'}
      className={cn('print:hidden', className)} aria-label={action} title={action}
      onClick={() => setTheme(dark ? 'light' : 'dark')}>
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      {!compact && (dark ? 'Light mode' : 'Dark mode')}
    </Button>
  );
}
