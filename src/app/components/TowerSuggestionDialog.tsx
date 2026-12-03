import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { dashboardLink } from '../data/dashboardNavigation';
import type { Tower } from '../data/mockData';
import { sourceLink, submitTowerSuggestion, suggestionFields } from '../data/towerSuggestionService';
import type { TowerSuggestionField } from '../lib/database.types';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

export function TowerSuggestionDialog({ tower, onClose }: { tower: Tower; onClose: () => void }) {
  const [field, setField] = useState<TowerSuggestionField>('occupied_units');
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [source, setSource] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const pending = useRef(false);
  const isAddress = field === 'address';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || submitted) return;
    const url = sourceLink(source.trim());
    if (source.trim() && !url) {
      setError('Enter a source link that starts with https:// or http://.');
      return;
    }

    pending.current = true;
    setSending(true);
    setError('');
    try {
      await submitTowerSuggestion(tower, field, value, reason, url);
      setSubmitted(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to submit your suggestion.');
    } finally {
      pending.current = false;
      setSending(false);
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open && !pending.current) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="text-left">
          <DialogTitle>{submitted ? 'Suggestion submitted' : 'Suggest a tower update'}</DialogTitle>
          <DialogDescription>{tower.name} · {tower.region} · {tower.dataYear}</DialogDescription>
        </DialogHeader>
        {submitted ? (
          <>
            <p role="status" className="rounded-lg bg-info-soft p-3 text-sm text-info-ink">Your suggestion is pending admin review.</p>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>Done</Button>
              <Button asChild><Link to={dashboardLink('my-submissions')}>My Submissions</Link></Button>
            </DialogFooter>
          </>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-3 rounded-lg border bg-muted/40 p-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span className="block">Field to correct</span>
                <select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={field} disabled={sending} onChange={event => {
                  setField(event.target.value as TowerSuggestionField);
                  setValue('');
                  setError('');
                }}>
                  {(Object.keys(suggestionFields) as TowerSuggestionField[]).map(key => (
                    <option key={key} value={key}>{suggestionFields[key].label}</option>
                  ))}
                </select>
              </label>
              <div className="space-y-1 text-sm">
                <p className="font-medium">Current value</p>
                <p className="break-words text-muted-foreground">{suggestionFields[field].value(tower) || 'Not reported'}</p>
              </div>
            </div>
            <label className="block space-y-1 text-sm font-medium">
              <span>Proposed value</span>
              <Input key={field} value={value} onChange={event => setValue(event.target.value)} required disabled={sending}
                inputMode={isAddress ? 'text' : 'numeric'} pattern={isAddress ? undefined : '[0-9]+'} maxLength={isAddress ? 300 : 10} />
            </label>
            <label className="block space-y-1 text-sm font-medium">
              <span>Why should this change?</span>
              <Textarea value={reason} onChange={event => setReason(event.target.value)} maxLength={1000} required disabled={sending} />
            </label>
            <label className="block space-y-1 text-sm font-medium">
              <span>Source link <span className="font-normal text-muted-foreground">(optional)</span></span>
              <Input type="url" value={source} onChange={event => setSource(event.target.value)} maxLength={500} disabled={sending} placeholder="https://" />
            </label>
            {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger-ink">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={sending}>Cancel</Button>
              <Button type="submit" disabled={sending}>{sending ? 'Submitting…' : 'Submit suggestion'}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
