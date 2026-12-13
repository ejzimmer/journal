import { IconProps } from './types';

export function MoonIcon({ colour = 'currentColor', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      stroke={colour}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="100%"
      fill="none"
      {...props}
    >
      <path d="M16.5,12 A7,7 0 0 1 8,3.5 A7,7 0 1 0 16.5,12 Z" />
    </svg>
  );
}
