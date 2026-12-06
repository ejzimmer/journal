import { IconProps } from './types';

type PlayButtonIconProps = IconProps & { fill?: string };

export function PlayButtonIcon({
  colour = 'currentColor',
  fill = colour,
  ...props
}: PlayButtonIconProps) {
  return (
    <svg
      stroke={colour}
      fill={fill}
      width="100%"
      strokeWidth="2"
      viewBox="0 0 20 20"
      strokeLinejoin="round"
      strokeLinecap="round"
      {...props}
    >
      <path d="M4,4 L16,10 4,16z" />
    </svg>
  );
}
