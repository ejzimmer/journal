import { ComponentProps, ReactNode } from 'react';

import './GaugeSwatch.css';
import gaugeIcon from './icons/gauge.svg';

type GaugeSwatchProps = Omit<ComponentProps<'div'>, 'children'> & {
  rows?: ReactNode;
  stitches?: ReactNode;
};

export function GaugeSwatch({ rows, stitches, ...divProps }: GaugeSwatchProps) {
  return (
    <div {...divProps} className="gauge-swatch">
      <img src={gaugeIcon} alt="" />
      <span className="gauge-rows">{rows}</span>
      <span className="gauge-stitches">{stitches}</span>
    </div>
  );
}
