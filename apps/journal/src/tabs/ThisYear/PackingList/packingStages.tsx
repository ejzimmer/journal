import { ReactNode } from 'react';
import { ChecklistIcon } from 'shared/icons/Checklist';
import { ClockIcon } from 'shared/icons/Clock';
import { PlaneIcon } from 'shared/icons/Plane';
import { PackingStage } from './packingTypes';

export const STAGE_LABELS: Record<PackingStage, string> = {
  now: 'Pack now',
  later: 'Later',
  leaving: 'Leaving day',
};

export const STAGE_ICONS: Record<PackingStage, ReactNode> = {
  now: <ChecklistIcon width="15px" />,
  later: <ClockIcon width="15px" />,
  leaving: <PlaneIcon width="16px" />,
};
