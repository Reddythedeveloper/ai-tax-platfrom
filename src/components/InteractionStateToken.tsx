import React, { useState } from 'react';
import type { DataState } from '../data/schema';

export interface InteractionStateTokenProps {
  state: DataState;
  reason?: string;
  confidenceScore?: number;
  onClick?: () => void;
  style?: React.CSSProperties;
}

function getConfidenceLabel(score: number): string {
  if (score >= 90) return 'High confidence';
  if (score >= 75) return 'Medium confidence';
  return 'Low confidence';
}

export default function InteractionStateToken({
  state,
  reason,
  confidenceScore,
  onClick,
  style,
}: InteractionStateTokenProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // Default reasons if none provided
  const defaultReasons: Record<DataState, string> = {
    ai_generated: 'Extracted or calculated automatically by AI stub model.',
    verified: 'Verified and locked by tax preparer or user.',
    editable: 'Open for manual entry or direct editing.',
    locked: 'Locked because return has been filed or processed.',
    requires_approval: 'Pending review or sign-off before proceeding.',
  };

  const displayReason = reason || defaultReasons[state];

  // Base badge formatting per state
  const getBadgeStyle = (): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '3px 8px',
      borderRadius: '12px',
      fontSize: '0.72rem',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
      position: 'relative',
      userSelect: 'none',
      ...style,
    };

    switch (state) {
      case 'ai_generated':
        return {
          ...baseStyle,
          backgroundColor: 'rgba(168,85,247,0.15)',
          color: '#d8b4fe',
          border: '1px dashed #a855f7',
          cursor: onClick ? 'pointer' : 'help',
        };
      case 'verified':
        return {
          ...baseStyle,
          backgroundColor: 'rgba(34,197,94,0.2)',
          color: 'var(--success)',
          border: '1px solid transparent',
          cursor: onClick ? 'pointer' : 'help',
        };
      case 'editable':
        return {
          ...baseStyle,
          backgroundColor: isHovered ? 'rgba(59,130,246,0.25)' : 'rgba(59,130,246,0.15)',
          color: '#60a5fa',
          border: '1px solid #3b82f6',
          cursor: 'pointer',
          transition: 'background-color 0.15s ease',
        };
      case 'locked':
        return {
          ...baseStyle,
          backgroundColor: 'rgba(107,114,128,0.2)',
          color: '#9ca3af',
          border: '1px solid transparent',
          cursor: 'not-allowed',
        };
      case 'requires_approval':
        return {
          ...baseStyle,
          backgroundColor: 'rgba(245,158,11,0.2)',
          color: '#fbbf24',
          border: '1px solid #f59e0b',
          cursor: onClick ? 'pointer' : 'help',
        };
      default:
        return baseStyle;
    }
  };

  const getLabel = () => {
    switch (state) {
      case 'ai_generated':
        return confidenceScore !== undefined && confidenceScore !== null
          ? `🤖 ${confidenceScore}% - ${getConfidenceLabel(confidenceScore)}`
          : '🤖 AI Generated';
      case 'verified':
        return '✓ Verified';
      case 'editable':
        return '✏️ Editable';
      case 'locked':
        return '🔒 Locked';
      case 'requires_approval':
        return '⚠️ Requires Approval';
    }
  };

  return (
    <span
      style={getBadgeStyle()}
      onMouseEnter={() => {
        setIsHovered(true);
        setShowTooltip(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowTooltip(false);
      }}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        } else {
          // Toggle tooltip on click if no onClick handler
          e.stopPropagation();
          setShowTooltip(!showTooltip);
        }
      }}
      title={displayReason}
    >
      <span>{getLabel()}</span>

      {/* Popover tooltip for explicit 1-line reason */}
      {showTooltip && (
        <span
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '6px',
            backgroundColor: '#1f2937',
            color: '#f3f4f6',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.68rem',
            fontWeight: 400,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
            border: '1px solid #374151',
            zIndex: 50,
            textTransform: 'none',
            letterSpacing: 'normal',
            pointerEvents: 'none',
          }}
        >
          {displayReason}
        </span>
      )}
    </span>
  );
}
