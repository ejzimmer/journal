import { useStorageContext } from 'shared/FirebaseContext';
import { PROJECTS_KEY } from '../projects/types';
import { PatternStepPosition } from './types';

export function useCurrentPatternStep(projectId: string) {
  const { useValue, setValue } = useStorageContext();
  const path = `${PROJECTS_KEY}/${projectId}/currentPatternStep`;
  const { value: currentStep } = useValue<PatternStepPosition>(path);

  const saveCurrentStep = (position: PatternStepPosition) =>
    setValue(path, position);

  return [currentStep, saveCurrentStep] as const;
}
