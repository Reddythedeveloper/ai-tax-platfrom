export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

/**
 * Breadcrumbs — orientation trail for navigation.
 * Phase 0: Placeholder only.
 * Phase 1+: Will render clickable breadcrumb links for wayfinding (Ch04).
 */
export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  // TODO: Phase 1 — implement clickable breadcrumb trail
  void items;
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {/* Placeholder — will render breadcrumb items */}
    </nav>
  );
}
