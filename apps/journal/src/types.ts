import { OrderedListItem } from 'shared/drag-and-drop/types';
import { BaseProject, BaseSubtask } from 'shared/projects/types';
import { SubtaskGoal, TaskGoal } from 'shared/dailyGoals/types';

export const TODO_KEY = 'today';
export type TodoTask = OrderedListItem & {
  description: string;
  category: string;
};

export const DAILY_KEY = `${TODO_KEY}/日`;
export const DAILY_RESET_KEY = `${TODO_KEY}/dailyReset`;
export type DailyTaskDetails = {
  type: '毎日' | '一度';
  status: 'ready' | 'done' | 'finished';
  lastCompleted: string;
  staysHome?: boolean;
};
export type DailyTask = DailyTaskDetails & TodoTask;

export const ONCE_KEY = `${TODO_KEY}/一`;
export const ONCE_RESET_KEY = `${TODO_KEY}/onceReset`;

export const WEEKLY_KEY = `${TODO_KEY}/週`;
export const WEEKLY_RESET_KEY = `${TODO_KEY}/weeklyReset`;
export type WeeklyTaskDetails = {
  frequency: number;
  completed?: string[];
  staysHome?: boolean;
  needsRestDay?: boolean;
};
export type WeeklyTask = WeeklyTaskDetails & TodoTask;

export const CALENDAR_KEY = `${TODO_KEY}/暦`;
export const CALENDAR_RESET_KEY = `${TODO_KEY}/calendarReset`;

export const STATUSES = ['ready', 'paused', 'finished'] as const;
export type CalendarTaskDetails = {
  dueDate: string;
  endDate?: string;
  status: (typeof STATUSES)[number];
  statusUpdateDate: string;
  repeats?: boolean;
};
export type CalendarTask = CalendarTaskDetails & TodoTask;

export const TODAY_TAB_KEY = '今日';
export const TODAY_SNAPSHOT_KEY = `${TODAY_TAB_KEY}/snapshot`;
export const TODAY_SNAPSHOT_RESET_KEY = `${TODAY_TAB_KEY}/snapshotReset`;
export const DAILY_GOALS_RESET_KEY = `${TODAY_TAB_KEY}/slotsReset`;
export type SnapshotEntry = { id: string; listId: string };
export type DailyGoalItem = SubtaskGoal | TaskGoal;

export const HEALTH_PATH = 'health';

export const DAILY_PATH = `${HEALTH_PATH}/daily`;
export type DayData = {
  id: string;
  consumed?: number;
  expended?: number;
  trackers?: string[];
};

export const EXERCISES_PATH = `${HEALTH_PATH}/exercises`;
export type Recommendation = 'increase' | 'decrease';
export type ExerciseUpdate = {
  id: string;
  date: string;
  details: string;
  recommendation?: Recommendation;
};
export type Exercise = {
  id: string;
  name: string;
  position?: number;
  updates?: Record<string, ExerciseUpdate>;
};

export const CLASSES_PATH = `${HEALTH_PATH}/classes`;
export type ClassBlock = {
  id: string;
  total: number;
  completed?: number[];
};
export type ExerciseClass = {
  id: string;
  description: string;
  blocks: ClassBlock[];
};

export const PROJECTS_KEY = 'projects';
export type ProjectSubtask = BaseSubtask & {
  category: Category;
};
export const PROJECT_COLOURS = {
  '🛒': 'hsl(197 36% 70% /.5)',
  '📓': 'hsl(0  0% 49% / .5)',
  '🖊️': 'hsl(209 79% 48% /.5)',
  '👩‍💻': 'hsl(93 90% 45% / .5)',
  '🧹': 'hsl(45 100% 76% / .5)',
  '🪡': 'hsl(203 85% 77% / .5)',
  '🧶': 'hsl(339 78% 67% / .5)',
  '🚚': 'hsl(352 90% 45% / .5)',
  '✈️': 'hsl(202 100% 33% / .5)',
  '🏃‍♀️': 'hsl(265 85% 50% / .5)',
  '🧽': 'hsl(50 100% 60% / .5)',
  '🍞': 'hsl(28 75% 42% / .5)',
  '🇯🇵': 'hsl(350 100% 40% / .5)',
  '🧑‍🤝‍🧑': 'hsl(200 90% 60% / .5)',
  '💰': 'hsl(45 90% 50% / .5)',
  '🎤': 'hsl(0 0% 25% / .5)',
  '🧘': 'hsl(32 100% 55% / .5)',
  '🖍️': 'hsl(0 80% 60% / .5)',
  '🇫🇷': 'hsl(225 100% 30% / .5)',
};
export const categories = Object.keys(PROJECT_COLOURS);
export type Category = keyof typeof PROJECT_COLOURS;
export type ProjectStatus = 'ready' | 'in_progress' | 'done';
export type ProjectDetails = OrderedListItem &
  BaseProject & {
    category: Category;
    status?: ProjectStatus;
    subtasks?: Record<string, ProjectSubtask>;
    startedOn?: string;
    completedAt?: string;
    allSubtasksDone?: boolean;
  };
