import { IconProps } from './types';

export function ExternalLinkIcon({
  colour = 'currentColor',
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      stroke={colour}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      width="100%"
      fill="none"
      {...props}
    >
      <path d="M22,2 H8 Q2,2 2,8 V28 Q2,34 8,34 H28 Q34,34 34,28 V14" />
      <path d="M28,2 H34 V8 M34,2 L25,11" />
    </svg>
  );
}
