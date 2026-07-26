import React from 'react';

interface Props {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ModernAIIcon: React.FC<Props> = ({
  size = 18,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    {/* Main 4-point AI Neural Sparkle */}
    <path
      d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"
      fill={color}
    />
    {/* Secondary Accent Sparkle */}
    <path
      d="M19 2C19 4.2 20.8 6 23 6C20.8 6 19 7.8 19 10C19 7.8 17.2 6 15 6C17.2 6 19 4.2 19 2Z"
      fill={color}
      opacity="0.85"
    />
  </svg>
);

export default ModernAIIcon;
