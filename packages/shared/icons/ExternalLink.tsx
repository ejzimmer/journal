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
      <path d="M9,4 L4,4 4,16 16,16 16,11" />
      <path d="M12,3 L17,3 17,8 M17,3 L9,11" />
    </svg>
  );
}
