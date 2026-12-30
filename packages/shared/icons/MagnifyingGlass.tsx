import { IconProps } from './types';

export function MagnifyingGlassIcon({
  colour = 'currentColor',
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      strokeLinecap="round"
      width="100%"
      stroke={colour}
      strokeWidth="2"
      fill="none"
      {...props}
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <line x1="12.5" y1="12.5" x2="17" y2="17" />
    </svg>
  );
}
