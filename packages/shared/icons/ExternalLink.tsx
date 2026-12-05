import { IconProps } from './types';

export function ExternalLinkIcon({
  colour = 'currentColor',
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      stroke={colour}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      width="100%"
      fill="none"
      {...props}
    >
      <path d="M8,4 H5 Q2,4 2,7 V15 Q2,18 5,18 H13 Q16,18 16,15 V12" />
      <path d="M12,2 H18 V8 M18,2 L9,11" />
    </svg>
  );
}
