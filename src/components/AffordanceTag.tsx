import React from 'react';
import type { DataState } from '../data/schema';
import InteractionStateToken from './InteractionStateToken';

interface AffordanceTagProps {
  state: DataState;
}

/**
 * AffordanceTag — delegates to InteractionStateToken (Ch08).
 */
export default function AffordanceTag({ state }: AffordanceTagProps) {
  return <InteractionStateToken state={state} />;
}

