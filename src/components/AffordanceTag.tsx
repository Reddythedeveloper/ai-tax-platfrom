import { DataState } from '../data/schema';

interface AffordanceTagProps {
  state: DataState;
}

/**
 * AffordanceTag — visual indicator for field editability/state.
 * Phase 0: Placeholder only.
 * Phase 4+: Will render visual affordance cues for clickable vs editable vs locked states (Ch08).
 */
export default function AffordanceTag({ state }: AffordanceTagProps) {
  // TODO: Phase 4 — implement affordance visual language
  void state;
  return (
    <span className="affordance-tag">
      {/* Placeholder — will show data state affordance */}
    </span>
  );
}
