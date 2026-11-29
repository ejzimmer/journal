import { ComponentProps, ReactNode } from 'react';

import './GaugeSwatch.css';
import gaugeIcon from './icons/gauge.svg';

type GaugeSwatchProps = Omit<ComponentProps<'div'>, 'children'> & {
  rows?: ReactNode;
  stitches?: ReactNode;
};

export function GaugeSwatch({
  rows,
  stitches,
  className,
  ...divProps
}: GaugeSwatchProps) {
  return (
    <div
      {...divProps}
      className={['gauge-swatch', className].filter(Boolean).join(' ')}
    >
      <img src={gaugeIcon} alt="" />
      {rows && <span className="gauge-rows">{rows}</span>}
      {stitches && <span className="gauge-stitches">{stitches}</span>}
    </div>
  );
}
