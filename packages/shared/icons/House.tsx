import { IconProps } from './types';

export function HouseIcon({ colour = 'currentColor', ...props }: IconProps) {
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
      <path d="M2.5,10 L10,3 17.5,10 M5,8 V17 H15 V8" />
    </svg>
  );
}
