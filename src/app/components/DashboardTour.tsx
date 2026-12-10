import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { dashboardLink, sectionsForRole } from '../data/dashboardNavigation';
import type { User } from '../context/AuthContext';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';

const guideNotes = {
  dashboard: 'Track occupancy and population by year.',
  regions: 'Select a city to find towers on the map.',
  'tower-data': 'Search records and check recorded vacancies.',
  reports: 'Download a PDF, Excel, or CSV report.',
  'my-submissions': 'Track corrections you suggest in the directory.',
  profile: 'Update your display name.',
  towers: 'Add, edit, or delete tower records.',
  users: 'Find users and send password reset links.',
  'review-suggestions': 'Approve or reject proposed corrections.',
};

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
  const sections = sectionsForRole(role).filter(section => section.id !== 'about');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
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
          <DialogDescription>Choose a page to get started.</DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-border">
          {sections.map(section => (
            <li key={section.id}>
              <Link
                to={activeTab === section.id ? location : dashboardLink(section.id)}
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  visitedSection.current = true;
                  onOpenChange(false);
                }}
                className="flex items-center justify-between gap-3 rounded-sm py-2.5 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-info-ink"
              >
                <span>
                  <span className="font-medium text-foreground">{section.label}</span>
                  <span className="block text-xs text-muted-foreground">{guideNotes[section.id]}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-info-ink" />
              </Link>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
