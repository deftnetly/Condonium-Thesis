import { useState } from 'react';
import { Check, Key, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Button, buttonVariants } from './ui/button';

type ResetRequest =
  | { status: 'idle' | 'sending' | 'accepted' }
  | { status: 'failed'; message: string };

export function UserPasswordResetButton({ name, email }: { name: string; email: string | null }) {
  const { sendPasswordReset } = useAuth();
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ResetRequest>({ status: 'idle' });
  const sending = request.status === 'sending';
  const accepted = request.status === 'accepted';

  const handleOpenChange = (nextOpen: boolean) => {
    if (sending) return;
    if (nextOpen) setRequest({ status: 'idle' });
    setOpen(nextOpen);
  };

  const handleSend = async () => {
    if (!email || sending || accepted) return;
    setRequest({ status: 'sending' });

    const result = await sendPasswordReset(email);
    setRequest(result.success
      ? { status: 'accepted' }
      : { status: 'failed', message: result.error ?? 'Unable to request a password reset. Please try again.' });
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
          disabled={!email}
          aria-label={`Reset password for ${name}`}
        >
          <Key aria-hidden="true" className="size-4" />
          Reset password
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader className="text-left">
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {accepted ? <Check aria-hidden="true" className="size-5" /> : <Key aria-hidden="true" className="size-5" />}
          </div>
          <AlertDialogTitle>{accepted ? 'Reset request accepted' : 'Send a password reset link?'}</AlertDialogTitle>
          <AlertDialogDescription>
            {accepted
              ? 'The recipient can use the link in their email to choose a new password.'
              : 'Send the account holder an email with a link to choose a new password.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="min-w-0 rounded-lg border bg-muted/50 px-4 py-3">
          <p className="break-words text-sm font-medium">{name}</p>
          <p className="break-words text-sm text-muted-foreground">{email}</p>
        </div>
        {request.status === 'failed' && (
          <p role="alert" className="rounded-md border border-danger-border bg-danger-soft px-3 py-2 text-sm text-danger-ink">
            {request.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={sending}>{accepted ? 'Done' : 'Cancel'}</AlertDialogCancel>
          {!accepted && (
            <Button type="button" disabled={sending} onClick={handleSend}>
              {sending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {sending ? 'Sending…' : 'Send reset link'}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
