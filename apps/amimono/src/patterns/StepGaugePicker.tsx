import { IconButton } from 'shared/controls/IconButton';
import { Menu } from 'shared/controls/Menu';
import gaugeIcon from '../details/icons/gauge.svg';
import { describeGaugeOption } from './gaugeWording';
import { PatternGauge, PatternPieceKey, PatternStepKey } from './types';

import './StepGaugePicker.css';

export type StepGaugeChoice = {
  gauges: PatternGauge[];
  onChoose: (
    piece: PatternPieceKey,
    step: PatternStepKey,
    gaugeId: string,
  ) => void;
};

type StepGaugePickerProps = {
  gaugeId: string;
  gauges: PatternGauge[];
  onChoose: (gaugeId: string) => void;
};

export function StepGaugePicker({
  gaugeId,
  gauges,
  onChoose,
}: StepGaugePickerProps) {
  const chosenGauge = gauges.find(({ id }) => id === gaugeId) ?? gauges[0];
  const isCustomised = chosenGauge.id !== gauges[0].id;

  return (
    <Menu
      trigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          className={`step-gauge-button${isCustomised ? ' customised' : ''}`}
          label={`Gauge: ${describeGaugeOption(chosenGauge)}`}
        >
          <img src={gaugeIcon} alt="" />
        </IconButton>
      )}
    >
      {({ onClose }) =>
        gauges.map((gauge) => (
          <Menu.Action
            key={gauge.id}
            className="step-gauge-option"
            aria-current={gauge.id === chosenGauge.id}
            onClick={() => {
              onChoose(gauge.id);
              onClose();
            }}
          >
            {describeGaugeOption(gauge)}
          </Menu.Action>
        ))
      }
    </Menu>
  );
}
