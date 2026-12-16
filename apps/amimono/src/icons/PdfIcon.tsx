import { IconProps } from 'shared/icons/types';

export function PdfIcon({ colour = 'currentColor', ...props }: IconProps) {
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
      <path d="M4,2 L12,2 16,6 16,18 4,18 Z" />
      <path d="M12,2 L12,6 16,6" />
      <path d="M7,10 L13,10 M7,14 L13,14" />
    </svg>
  );
}
