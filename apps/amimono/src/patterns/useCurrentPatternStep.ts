import { useStorageContext } from 'shared/FirebaseContext';
import { CURRENT_PATTERN_STEPS_KEY, PatternStepPosition } from './types';

export function useCurrentPatternStep(patternId: string) {
  const { useValue, setValue } = useStorageContext();
  const path = `${CURRENT_PATTERN_STEPS_KEY}/${patternId}`;
  const { value: currentStep } = useValue<PatternStepPosition>(path);

  const saveCurrentStep = (position: PatternStepPosition) =>
    setValue(path, position);

  return [currentStep, saveCurrentStep] as const;
}
