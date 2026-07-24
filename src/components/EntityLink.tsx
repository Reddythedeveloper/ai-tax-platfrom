interface EntityLinkProps {
  entityType: 'client' | 'return' | 'document' | 'task' | 'message' | 'field';
  entityId: string;
  children?: React.ReactNode;
}

/**
 * EntityLink — generic clickable cross-reference.
 * Phase 0: Placeholder only.
 * Phase 3+: Will render as a navigable link to the referenced entity's detail page (Ch04).
 * Used everywhere to create the cross-object navigation web.
 */
export default function EntityLink({ entityType, entityId, children }: EntityLinkProps) {
  // TODO: Phase 3 — implement navigation to entity detail pages
  void entityType;
  void entityId;
  return (
    <span className="entity-link">
      {children ?? `${entityType}:${entityId}`}
    </span>
  );
}
