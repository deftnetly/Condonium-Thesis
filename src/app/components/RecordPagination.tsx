import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Pagination, PaginationContent, PaginationItem } from './ui/pagination';

type RecordPaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function RecordPagination({ page, pageCount, onPageChange }: RecordPaginationProps) {
  if (pageCount <= 1) return null;

  const firstPage = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(pageCount, 5) }, (_, index) => firstPage + index);

  return (
    <div className="mt-4 space-y-2 text-center">
      <p role="status" className="text-xs tabular-nums text-muted-foreground">Page {page} of {pageCount}</p>
      <Pagination aria-label="Tower records pages">
        <PaginationContent className="gap-0.5 sm:gap-1">
          <PaginationItem>
            <Button type="button" variant="ghost" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
              <ChevronLeft aria-hidden="true" />
            </Button>
          </PaginationItem>
          {pages.map(number => (
            <PaginationItem key={number}>
              <Button type="button" variant={number === page ? 'outline' : 'ghost'} size="icon" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => onPageChange(number)}>
                {number}
              </Button>
            </PaginationItem>
          ))}
          <PaginationItem>
            <Button type="button" variant="ghost" size="icon" aria-label="Next page" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}>
              <ChevronRight aria-hidden="true" />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
