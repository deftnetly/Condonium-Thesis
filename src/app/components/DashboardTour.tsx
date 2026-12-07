import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { dashboardLink, dashboardSections } from '../data/dashboardNavigation';
import type { User } from '../context/AuthContext';
import { getDashboardTour } from '../data/dashboardTour';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';

type DashboardTourProps = {
  role: User['role'];
  activeTab: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restoreFocus: (visitedSection: boolean) => void;
};

export function DashboardTour({ role, activeTab, open, onOpenChange, restoreFocus }: DashboardTourProps) {
  const location = useLocation();
  const [stepIndex, setStepIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const visitedSection = useRef(false);
  const finished = useRef(false);
  const steps = getDashboardTour(role);
  const step = steps[stepIndex];
  const destination = dashboardSections.find(section => section.id === step.section);
  const lastStep = stepIndex === steps.length - 1;

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open, stepIndex]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-2xl bg-card p-0 sm:max-w-xl"
        onOpenAutoFocus={event => {
          event.preventDefault();
          heading.current?.focus();
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          restoreFocus(visitedSection.current);
          visitedSection.current = false;
          if (finished.current) {
            finished.current = false;
            setStepIndex(0);
          }
        }}
      >
        <DialogHeader className="gap-4 border-b border-border bg-info-soft px-5 pt-5 pb-4 text-left sm:px-6">
          <div className="flex items-center gap-3 pr-7">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-info-border bg-card text-info-ink">
              <Compass aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="mb-1 text-xs font-semibold text-info-ink">System guide</p>
              <DialogTitle asChild>
                <h2 ref={heading} tabIndex={-1} className="text-xl leading-tight outline-none">{step.title}</h2>
              </DialogTitle>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium tabular-nums text-info-ink">Step {stepIndex + 1} of {steps.length}</p>
            <div className="grid auto-cols-fr grid-flow-col gap-1" aria-hidden="true">
              {steps.map((item, index) => (
                <span key={item.title} className={`h-1 rounded-full ${index <= stepIndex ? 'bg-info-ink' : 'bg-info-border'}`} />
              ))}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          <DialogDescription className="leading-relaxed text-foreground">{step.description}</DialogDescription>
          <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-info-ink">
            {step.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}
          </ul>
          {destination && (
            <Button asChild variant="outline" className="min-h-11 border-info-border text-info-ink">
              <Link
                to={activeTab === destination.id ? location : dashboardLink(destination.id)}
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  visitedSection.current = true;
                  onOpenChange(false);
                }}
              >
                Open {destination.label} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>

        <DialogFooter className="flex-row items-center justify-between gap-2 border-t border-border px-5 py-3 sm:justify-between sm:px-6">
          {stepIndex === 0 ? (
            <Button type="button" variant="ghost" className="min-h-11" onClick={() => onOpenChange(false)}>Skip for now</Button>
          ) : (
            <Button type="button" variant="ghost" className="min-h-11" onClick={() => setStepIndex(stepIndex - 1)}>
              <ArrowLeft aria-hidden="true" /> Back
            </Button>
          )}
          <Button type="button" className="min-h-11" onClick={() => {
            if (lastStep) {
              finished.current = true;
              onOpenChange(false);
            } else {
              setStepIndex(stepIndex + 1);
            }
          }}>
            {lastStep ? 'Finish tour' : <>Next <ArrowRight aria-hidden="true" /></>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
