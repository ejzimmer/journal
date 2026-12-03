import accessoryIcon from './icons/accessory.svg';
import amigurumiIcon from './icons/amigurumi.svg';
import blanketIcon from './icons/blanket.svg';
import cardiganIcon from './icons/cardigan.svg';
import dressIcon from './icons/dress.svg';
import hatIcon from './icons/hat.svg';
import jumperIcon from './icons/jumper.svg';
import shawlIcon from './icons/shawl.svg';
import socksIcon from './icons/socks.svg';
import vestIcon from './icons/vest.svg';
import { ProjectListOption } from 'shared/projects/types';
import { ListKey, ProjectType } from './types';

type ProjectTypeDetails = {
  label: string;
  icon: string;
  pastel: string;
  dark: string;
};

export const PROJECT_TYPES: Record<ProjectType, ProjectTypeDetails> = {
  socks: {
    label: 'Socks',
    icon: socksIcon,
    pastel: 'rgb(148 219 207)',
    dark: 'rgb(56 168 150)',
  },
  jumper: {
    label: 'Jumper',
    icon: jumperIcon,
    pastel: 'rgb(193 142 230)',
    dark: 'rgb(122 50 174)',
  },
  vest: {
    label: 'Vest',
    icon: vestIcon,
    pastel: 'rgb(248 188 119)',
    dark: 'rgb(226 132 44)',
  },
  dress: {
    label: 'Dress/skirt',
    icon: dressIcon,
    pastel: 'rgb(232 165 222)',
    dark: 'rgb(160 60 150)',
  },
  cardigan: {
    label: 'Cardigan',
    icon: cardiganIcon,
    pastel: 'rgb(248 140 185)',
    dark: 'rgb(174 50 102)',
  },
  amigurumi: {
    label: 'Amigurumi',
    icon: amigurumiIcon,
    pastel: 'rgb(160 160 238)',
    dark: 'rgb(50 50 174)',
  },
  hat: {
    label: 'Hat',
    icon: hatIcon,
    pastel: 'rgb(248 221 89)',
    dark: 'rgb(174 153 50)',
  },
  blanket: {
    label: 'Blanket',
    icon: blanketIcon,
    pastel: 'rgb(157 222 124)',
    dark: 'rgb(92 174 50)',
  },
  shawl: {
    label: 'Shawl',
    icon: shawlIcon,
    pastel: 'rgb(139 203 249)',
    dark: 'rgb(50 122 174)',
  },
  accessory: {
    label: 'Accessory',
    icon: accessoryIcon,
    pastel: 'rgb(246 166 176)',
    dark: 'rgb(180 66 86)',
  },
};

export const LIST_LABELS: Record<ListKey, string> = {
  priority: 'Priority',
  portable: 'Portable',
  future: 'Future',
  done: 'Done',
};

export const LIST_OPTIONS = Object.fromEntries(
  Object.entries(LIST_LABELS).map(([key, label]) => [key, { key, label }]),
) as { [K in ListKey]: ProjectListOption<K> };
