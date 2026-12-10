import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { dashboardLink, sectionsForRole } from '../data/dashboardNavigation';
import type { User } from '../context/AuthContext';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';

const guideTopics = [
  {
    section: 'regions',
    title: 'Find a building on the map',
    steps: <>Open the <strong>City</strong> list and choose <strong>Quezon City</strong>. Press a building icon on the map to see its name and address.</>,
  },
  {
    section: 'tower-data',
    title: 'Look up a building or check vacancies',
    steps: <>Type a name or street in <strong>Tower name or address</strong>. Choose a <strong>Data year</strong>, then check <strong>Vacant units</strong> in the matching row to see how many homes were empty that year.</>,
  },
  {
    section: 'dashboard',
    title: 'See how many people live in condo buildings',
    steps: <>On a phone, open <strong>Change filters</strong>. Choose a <strong>Data Year</strong> and <strong>City</strong>, then check <strong>Estimated Population</strong> for the approximate number of residents.</>,
  },
  {
    section: 'reports',
    title: 'Download a PDF',
    steps: <>On a phone, open <strong>Report options</strong>. Choose a <strong>Data Year</strong> and <strong>City</strong>. Under <strong>Export format</strong>, choose <strong>PDF</strong>, then press <strong>Export PDF</strong>.</>,
  },
  {
    section: 'tower-data',
    role: 'customer',
    title: 'Tell us about a mistake in a record',
    steps: <>Find the building and press <strong>Suggest update</strong> on its row. Pick what needs fixing, enter the correction and why, then press <strong>Submit suggestion</strong>.</>,
  },
  {
    section: 'my-submissions',
    title: 'Check a correction you sent',
    steps: <>Find your suggestion. <strong>Pending</strong> means it is waiting for review. Check its status and any reply here.</>,
  },
  {
    section: 'profile',
    title: 'Change the name shown in the app',
    steps: <>Enter your new name in <strong>Display name</strong>, then press <strong>Save changes</strong>.</>,
  },
  {
    section: 'towers',
    title: 'Add a building record',
    steps: <>Press <strong>Add Tower</strong>. Fill in the building details and the year they describe. Press <strong>Add Tower</strong> in the form to save.</>,
  },
  {
    section: 'users',
    title: 'Help a user reset their password',
    steps: <>Search for the user by name or email. Press <strong>Reset password</strong> next to their name, then <strong>Send reset link</strong>.</>,
  },
  {
    section: 'review-suggestions',
    title: 'Review a proposed correction',
    steps: <>Press <strong>Review suggestion</strong> and check the proposed change. Choose <strong>Approve and apply</strong> to update the record or <strong>Reject</strong> to decline it.</>,
  },
] as const;

type DashboardTourProps = {
  role: User['role'];
  activeTab: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restoreFocus: (visitedSection: boolean) => void;
};

export function DashboardTour({ role, activeTab, open, onOpenChange, restoreFocus }: DashboardTourProps) {
  const location = useLocation();
  const heading = useRef<HTMLHeadingElement>(null);
  const visitedSection = useRef(false);
  const sections = sectionsForRole(role);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
        onOpenAutoFocus={event => {
          event.preventDefault();
          heading.current?.focus();
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          restoreFocus(visitedSection.current);
          visitedSection.current = false;
        }}
      >
        <DialogHeader className="text-left">
          <DialogTitle asChild><h2 ref={heading} tabIndex={-1} className="outline-none">System guide</h2></DialogTitle>
          <DialogDescription>Choose a task below and follow the steps on the page it opens.</DialogDescription>
        </DialogHeader>
        <p className="rounded-lg border border-info-border bg-info-soft p-3 text-sm leading-relaxed text-foreground">
          A <strong>condominium</strong> is a building where homes can be owned separately. A <strong>tower</strong> is one building, and a <strong>unit</strong> is one home. <strong>Occupancy</strong> is the percentage of homes in use.
        </p>
        <ul className="divide-y divide-border">
          {guideTopics.map(topic => {
            const section = sections.find(item => item.id === topic.section);
            if (!section || ('role' in topic && topic.role !== role)) return null;

            return <li key={topic.title}>
              <Link
                to={activeTab === section.id ? location : dashboardLink(section.id)}
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  visitedSection.current = true;
                  onOpenChange(false);
                }}
                className="block rounded-md px-2 py-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-info-ink"
              >
                <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="font-semibold text-foreground">{topic.title}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-info-ink">
                    Open {section.label} <ArrowRight aria-hidden="true" className="size-4" />
                  </span>
                </span>
                <span className="mt-1 block leading-relaxed text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground">{topic.steps}</span>
              </Link>
            </li>;
          })}
        </ul>
        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
