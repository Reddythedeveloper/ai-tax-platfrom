import type { AIOutput, AIOutputType } from '../data/schema';

/**
 * SIMULATED — not a real AI model.
 * Returns fabricated but plausible AI output for any entity.
 * Deterministic: same entityId + type always returns same result.
 * Confidence scores span 60-99 range deliberately (for Ch10 trust testing).
 */

// Simple hash function to get deterministic-but-varied results from entity ID
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

const explanations: Record<AIOutputType, string[]> = {
  extraction: [
    'Extracted value from document using OCR with pattern matching',
    'Value identified from structured form field in uploaded document',
    'Amount calculated by summing multiple line items from source document',
    'Data point extracted from table on specified page',
    'Value parsed from semi-structured text using NLP extraction',
  ],
  recommendation: [
    'Based on prior year data and current entries, this deduction may be applicable',
    'Similar clients in this bracket typically itemize — consider reviewing',
    'Income pattern suggests estimated tax payments may be beneficial',
    'This filing status optimization could reduce liability by an estimated 8-12%',
    'Review suggested: historical data indicates potential for additional credits',
  ],
  warning: [
    'Value differs significantly from prior year — manual review recommended',
    'Source document quality is low — extraction confidence reduced',
    'Potential duplicate entry detected across multiple source documents',
    'Unusual deduction amount relative to income level — may trigger audit flag',
    'Missing supporting documentation for claimed expense category',
  ],
  confidence_score: [
    'Score based on document clarity, field match quality, and cross-reference consistency',
    'Confidence adjusted for partially obscured source document',
    'High confidence: structured form with clear field labels',
    'Reduced confidence: handwritten annotations required interpretation',
    'Moderate confidence: value derived from multiple conflicting sources',
  ],
};

const suggestedActions: Record<AIOutputType, string[]> = {
  extraction: [
    'Verify extracted amount against original document',
    'Confirm this value matches your records',
    'Review source page for potential OCR errors',
  ],
  recommendation: [
    'Consider applying this deduction before filing',
    'Discuss with client during review meeting',
    'Run scenario comparison with alternative filing strategy',
  ],
  warning: [
    'Request updated document from client',
    'Flag for senior reviewer attention',
    'Add manual override with documented justification',
    'Request clarification from client before proceeding',
  ],
  confidence_score: [
    'No action needed — confidence is within acceptable range',
    'Manual verification recommended due to lower confidence',
    'Consider requesting clearer source document',
  ],
};

export function getFakeAIOutput(targetEntityId: string, type: AIOutputType): AIOutput {
  const hash = hashString(targetEntityId + type);
  
  // Generate confidence in 60-99 range with deliberate variation
  const confidence = 60 + (hash % 40);
  
  // Pick explanation and action deterministically
  const explanationList = explanations[type];
  const actionList = suggestedActions[type];
  const explanation = explanationList[hash % explanationList.length];
  const suggestedAction = actionList[hash % actionList.length];
  
  // Generate 1-3 evidence references
  const evidenceCount = 1 + (hash % 3);
  const evidenceRefs: string[] = [];
  for (let i = 0; i < evidenceCount; i++) {
    evidenceRefs.push(`doc-${(hash + i) % 18 + 1}`);
  }
  
  return {
    id: `ai-${type}-${targetEntityId}`,
    targetEntityId,
    type,
    confidence,
    explanation,
    evidenceRefs,
    suggestedAction,
  };
}

/**
 * Batch generate AI outputs for multiple entities.
 * Useful for populating dashboard views.
 */
export function getBatchAIOutputs(
  entityIds: string[],
  type: AIOutputType
): AIOutput[] {
  return entityIds.map(id => getFakeAIOutput(id, type));
}
