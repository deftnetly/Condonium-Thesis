import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useTowers } from '../context/TowersContext';
import { dashboardLink } from '../data/dashboardNavigation';
import {
  getTowerSuggestions, reviewTowerSuggestion, sourceLink, suggestionFields, suggestionStatusLabels,
  type ReviewDecision, type TowerSuggestion,
} from '../data/towerSuggestionService';
import type { TowerSuggestionStatus } from '../lib/database.types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';

const statusStyle = {
  pending: 'bg-warning-soft text-warning-ink',
  approved: 'bg-success-soft text-success-ink',
  rejected: 'bg-danger-soft text-danger-ink',
};

function formatSubmission(suggestion: TowerSuggestion, showSubmitter: boolean) {
  const date = new Date(suggestion.created_at).toLocaleDateString();
  if (!showSubmitter) return `Submitted ${date}`;

  const name = suggestion.submitter?.name?.trim();
  return `${name ? `Submitted by ${name}` : 'Unknown submitter'} · ${date}`;
}

export function TowerSuggestionsPage({ canReview = false }: { canReview?: boolean }) {
  const { refreshTowers } = useTowers();
  const [status, setStatus] = useState<TowerSuggestionStatus | 'all'>(canReview ? 'pending' : 'all');
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ suggestions: TowerSuggestion[]; hasMore: boolean } | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reviewing, setReviewing] = useState<TowerSuggestion | null>(null);

  useEffect(() => {
    let active = true;
    setResult(null);
    setError('');
    getTowerSuggestions(page, status, canReview)
      .then(result => { if (active) setResult(result); })
      .catch((error: Error) => { if (active) setError(error.message); });
    return () => { active = false; };
  }, [page, status, revision, canReview]);

  const onReviewed = (decision: ReviewDecision) => {
    setReviewing(null);
    setPage(0);
    setRevision(current => current + 1);
    setNotice(decision === 'approved' ? 'Suggestion approved. The tower record was updated.' : 'Suggestion rejected.');
    if (decision === 'approved') void refreshTowers();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{canReview ? 'Review Suggestions' : 'My Submissions'}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{canReview ? 'Review proposed changes before they appear in tower records and reports.' : 'Track the tower corrections you’ve suggested.'}</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          Status
          <select className="h-9 rounded-md border bg-card px-2" value={status} onChange={event => {
            setPage(0);
            setStatus(event.target.value as typeof status);
          }}>
            <option value="all">All statuses</option>
            {Object.entries(suggestionStatusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      {notice && <p role="status" className="rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm text-success-ink">{notice}</p>}
      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-4 text-sm">
          <p role="alert" className="text-danger-ink">{error}</p>
          <Button variant="outline" size="sm" onClick={() => setRevision(current => current + 1)}>Try again</Button>
        </div>
      ) : !result ? (
        <p role="status" className="text-sm text-muted-foreground">Loading suggestions…</p>
      ) : result.suggestions.length === 0 ? (
        <Card><CardContent className="space-y-3 p-6 text-sm text-muted-foreground">
          <p>{status === 'all' ? 'There are no submissions yet.' : `There are no ${status} suggestions.`}</p>
          {!canReview && <Button asChild variant="outline" size="sm"><Link to={dashboardLink('tower-data')}>Open Tower Directory</Link></Button>}
        </CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {result.suggestions.map(suggestion => {
            const source = sourceLink(suggestion.source_url);
            return (
              <Card key={suggestion.id}>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="text-base">{suggestion.tower_name} · {suggestion.data_year}</CardTitle>
                    <p className="mt-1 break-words text-sm text-muted-foreground">
                      {suggestionFields[suggestion.field].label} · {formatSubmission(suggestion, canReview)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[suggestion.status]}`}>
                    {suggestionStatusLabels[suggestion.status]}
                  </span>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <dl className="grid gap-3 rounded-lg border bg-muted/40 p-3 sm:grid-cols-2">
                    <div><dt className="text-muted-foreground">Value at submission</dt><dd className="break-words font-medium">{suggestion.original_value || 'Not reported'}</dd></div>
                    <div><dt className="text-muted-foreground">Proposed value</dt><dd className="break-words font-medium">{suggestion.proposed_value}</dd></div>
                  </dl>
                  <p className="whitespace-pre-wrap break-words text-foreground">{suggestion.reason}</p>
                  {source && <a href={source} target="_blank" rel="noopener noreferrer" className="inline-block font-medium text-info-ink underline underline-offset-4">View source</a>}
                  {suggestion.review_note && <p className="whitespace-pre-wrap break-words border-t pt-3 text-foreground"><span className="font-medium">Review note</span><br />{suggestion.review_note}</p>}
                  {canReview && suggestion.status === 'pending' && (
                    <div className="flex justify-end"><Button size="sm" onClick={() => setReviewing(suggestion)}>Review suggestion</Button></div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      {(page > 0 || result?.hasMore) && (
        <nav aria-label="Submission pages" className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" disabled={page === 0 || !result} onClick={() => setPage(current => current - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page + 1}</span>
          <Button variant="outline" size="sm" disabled={!result?.hasMore} onClick={() => setPage(current => current + 1)}>Next</Button>
        </nav>
      )}
      {reviewing && <ReviewDialog suggestion={reviewing} onClose={() => setReviewing(null)} onReviewed={onReviewed} />}
    </section>
  );
}

function ReviewDialog({ suggestion, onClose, onReviewed }: {
  suggestion: TowerSuggestion;
  onClose: () => void;
  onReviewed: (decision: ReviewDecision) => void;
}) {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState<ReviewDecision | null>(null);
  const [error, setError] = useState('');
  const pending = useRef(false);

  const decide = async (decision: ReviewDecision) => {
    if (pending.current) return;
    pending.current = true;
    setSaving(decision);
    setError('');
    try {
      await reviewTowerSuggestion(suggestion.id, decision, note);
      onReviewed(decision);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to review this suggestion.');
    } finally {
      pending.current = false;
      setSaving(null);
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open && !pending.current) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>Review suggestion</DialogTitle>
          <DialogDescription className="break-words">
            {suggestion.tower_name} · {suggestion.data_year}<br />
            {formatSubmission(suggestion, true)}
          </DialogDescription>
        </DialogHeader>
        <p className="break-words text-sm">Approving sets <strong>{suggestionFields[suggestion.field].label.toLowerCase()}</strong> to <strong>{suggestion.proposed_value}</strong>.</p>
        <label className="space-y-1 text-sm font-medium">
          <span>Note to submitter <span className="font-normal text-muted-foreground">(optional)</span></span>
          <Textarea maxLength={1000} value={note} onChange={event => setNote(event.target.value)} disabled={saving !== null} />
        </label>
        {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger-ink">{error}</p>}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={saving !== null}>Cancel</Button>
          <Button variant="outline" onClick={() => decide('rejected')} disabled={saving !== null}>{saving === 'rejected' ? 'Rejecting…' : 'Reject'}</Button>
          <Button onClick={() => decide('approved')} disabled={saving !== null || !suggestion.tower_id}>{saving === 'approved' ? 'Approving…' : 'Approve and apply'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
