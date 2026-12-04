import { MEASUREMENTS } from './measurements';
import { MeasurementKey } from './types';

import './MeasurementDiagram.css';

const GARMENT_OUTLINE =
  'M12.6 4.6 9 6C7.6 6.5 6.6 7.4 6 8.8L1.2 26.4 5.2 27.6 9 15.2V28H23V15.2L26.8 27.6 30.8 26.4 26 8.8C25.4 7.4 24.4 6.5 23 6L19.4 4.6C18 5.6 14 5.6 12.6 4.6Z';
const GARMENT_NECKLINE = 'M12.6 4.6C13.2 6.4 14.4 7.4 16 7.4S18.8 6.4 19.4 4.6';
const HOOD_OUTLINE =
  'M40 195 C 30 140 30 70 70 35 C 110 5 175 15 198 70 C 212 105 200 150 178 195 Z';

type Line = [x1: number, y1: number, x2: number, y2: number];

const GARMENT_LINES: Partial<Record<MeasurementKey, Line>> = {
  neckWidth: [12.6, 3.7, 19.4, 3.7],
  crossChest: [9.2, 10.5, 22.8, 10.5],
  bust: [9.2, 15.6, 22.8, 15.6],
  waist: [9.2, 21, 22.8, 21],
  hips: [9.2, 27.2, 22.8, 27.2],
  armholeDepth: [21.8, 5.7, 21.8, 15.2],
  hemToArmhole: [10.3, 15.4, 10.3, 28],
  waistToHip: [12.4, 21, 12.4, 28],
  biceps: [23.2, 15, 27.4, 13.9],
  wrist: [27, 28.4, 31, 27.2],
  wristToUnderarm: [23.8, 15.6, 27.5, 27.2],
};

const HOOD_LINES: Partial<Record<MeasurementKey, Line>> = {
  hoodHeight: [110, 195, 110, 18],
  hoodDepth: [40, 80, 178, 195],
  neckToBackOfHead: [214, 195, 214, 96],
  hoodWidth: [34, 96, 206, 96],
};

type MeasurementDiagramProps = {
  focusedMeasurement: MeasurementKey;
};

export function MeasurementDiagram({
  focusedMeasurement,
}: MeasurementDiagramProps) {
  const { label, description, guide } = MEASUREMENTS[focusedMeasurement];
  const garmentLine = GARMENT_LINES[focusedMeasurement];
  const hoodLine = HOOD_LINES[focusedMeasurement];

  return (
    <figure className="measurement-diagram">
      <svg viewBox="0 3 32 26" className="garment-diagram" aria-hidden="true">
        <path className="garment-outline" d={GARMENT_OUTLINE} />
        <path className="garment-outline neckline" d={GARMENT_NECKLINE} />
        {garmentLine && <MeasurementLine line={garmentLine} />}
      </svg>
      <svg viewBox="0 0 240 210" className="hood-diagram" aria-hidden="true">
        <path className="garment-outline" d={HOOD_OUTLINE} />
        {hoodLine && <MeasurementLine line={hoodLine} />}
      </svg>
      <figcaption>
        <strong>{label}</strong>
        <span>{description}</span>
        {guide && <span>{guide}</span>}
      </figcaption>
    </figure>
  );
}

type MeasurementLineProps = {
  line: Line;
};

function MeasurementLine({ line: [x1, y1, x2, y2] }: MeasurementLineProps) {
  return <line className="measurement-line" x1={x1} y1={y1} x2={x2} y2={y2} />;
}
