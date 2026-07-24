interface AIConfidenceIndicatorProps {
  confidence: number; // 0-100
}

/**
 * AIConfidenceIndicator — displays AI confidence level.
 * Phase 0: Placeholder only.
 * Phase 4+: Will render confidence meter/badge with color coding (Ch10).
 * Low confidence (<75) should be visually distinct to support trust/correction workflows.
 */
export default function AIConfidenceIndicator({ confidence }: AIConfidenceIndicatorProps) {
  // TODO: Phase 4 — implement confidence visualization
  void confidence;
  return (
    <span className="ai-confidence-indicator">
      {/* Placeholder — will show AI confidence level */}
    </span>
  );
}
