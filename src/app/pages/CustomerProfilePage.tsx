import { useRef, useState, type FormEvent } from 'react';
import { KeyRound, UserRound } from 'lucide-react';
import { profileNameMaxLength, useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export function CustomerProfilePage() {
  const { user, updateProfileName } = useAuth();
  const [draftName, setDraftName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const pending = useRef(false);

  if (!user) return null;

  const displayName = draftName ?? user.name;
  const changed = displayName.trim() !== user.name;

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || !changed) return;
    pending.current = true;
    setSaving(true);
    setFeedback(null);
    try {
      const result = await updateProfileName(displayName);
      if (result.success) setDraftName(null);
      setFeedback({ success: result.success, message: result.success ? 'Profile saved.' : result.error ?? 'Unable to save your profile.' });
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5" aria-labelledby="profile-heading">
      <div>
        <h1 id="profile-heading" className="text-2xl font-bold text-foreground sm:text-3xl">My Profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">Update the name shown in your dashboard.</p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft text-info-ink"><UserRound aria-hidden="true" className="size-5" /></span>
            <CardTitle>Personal information</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={saveProfile}>
              <div className="space-y-2">
                <Label htmlFor="customer-display-name">Display name</Label>
                <Input id="customer-display-name" autoComplete="name" required value={displayName} maxLength={profileNameMaxLength} disabled={saving}
                  onChange={event => { setDraftName(event.target.value); setFeedback(null); }} />
              </div>
              {feedback && (
                <p role={feedback.success ? 'status' : 'alert'} className={`rounded-md border p-3 text-sm ${feedback.success ? 'border-success-border bg-success-soft text-success-ink' : 'border-danger-border bg-danger-soft text-danger-ink'}`}>
                  {feedback.message}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving || !changed || !displayName.trim() || displayName.trim().length > profileNameMaxLength}>
                  {saving ? 'Saving…' : 'Save changes'}
                </Button>
                {changed && <Button type="button" variant="outline" disabled={saving} onClick={() => { setDraftName(null); setFeedback(null); }}>Cancel</Button>}
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground"><KeyRound aria-hidden="true" className="size-5" /></span>
            <CardTitle>Account details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div><dt className="text-muted-foreground">Sign-in email</dt><dd className="mt-1 break-words font-medium text-foreground">{user.email}</dd></div>
              <div><dt className="text-muted-foreground">Account type</dt><dd className="mt-1 font-medium text-foreground">User account</dd></div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
