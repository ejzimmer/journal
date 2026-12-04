export const PACKING_KEY = 'packing';

export const PACKING_STAGES = ['now', 'later', 'leaving'] as const;
export type PackingStage = (typeof PACKING_STAGES)[number];

export type PackingItem = {
  id: string;
  description: string;
  stage: PackingStage;
  isPacked: boolean;
  position: number;
};

export type PackingList = {
  id: string;
  description: string;
  dueDate: string;
  items?: Record<string, PackingItem>;
};
