import { ReactElement } from 'react';
import { render } from '@testing-library/react';
import {
  HealthStorageContext,
  HealthStorageContextType,
} from './HealthStorageContext';

export function createHealthStorageContext(
  overrides: Partial<HealthStorageContextType> = {},
): HealthStorageContextType {
  return {
    days: undefined,
    exercises: [],
    classes: [],
    isLoading: false,
    updateDay: jest.fn(),
    addExercise: jest.fn(),
    recordExercise: jest.fn(),
    editExerciseUpdate: jest.fn(),
    deleteExerciseUpdate: jest.fn(),
    addClass: jest.fn(),
    updateClass: jest.fn(),
    deleteClass: jest.fn(),
    ...overrides,
  };
}

export function renderWithHealthStorage(
  ui: ReactElement,
  overrides: Partial<HealthStorageContextType> = {},
) {
  const storageContext = createHealthStorageContext(overrides);
  const result = render(
    <HealthStorageContext.Provider value={storageContext}>
      {ui}
    </HealthStorageContext.Provider>,
  );
  const rerenderWithStorage = (
    newOverrides: Partial<HealthStorageContextType>,
  ) =>
    result.rerender(
      <HealthStorageContext.Provider
        value={createHealthStorageContext(newOverrides)}
      >
        {ui}
      </HealthStorageContext.Provider>,
    );
  return { ...result, storageContext, rerenderWithStorage };
}
