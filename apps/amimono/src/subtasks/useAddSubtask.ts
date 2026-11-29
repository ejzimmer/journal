import { useStorageContext } from 'shared/FirebaseContext';
import { Subtask } from '../projects/types';

export function useAddSubtask(subtasksPath: string, subtasks: Subtask[]) {
  const { setValue } = useStorageContext();

  return (description: string) => {
    const id = crypto.randomUUID();
    const position =
      Math.max(0, ...subtasks.map((subtask) => subtask.position)) + 1;
    setValue(`${subtasksPath}/${id}`, {
      id,
      description,
      status: 'ready',
      position,
    });
  };
}
