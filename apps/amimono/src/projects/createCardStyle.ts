import { CSSProperties } from 'react';
import { PROJECT_TYPES } from './projectTypes';
import { ProjectType } from './types';

export function createCardStyle(type: ProjectType) {
  return {
    ...createColourChannelProperties(
      '--card-pastel',
      PROJECT_TYPES[type].pastel,
    ),
    ...createColourChannelProperties('--card-dark', PROJECT_TYPES[type].dark),
  } as CSSProperties;
}

function createColourChannelProperties(name: string, rgb: string) {
  const [red, green, blue] = rgb.split(' ');
  return {
    [`${name}-red`]: red,
    [`${name}-green`]: green,
    [`${name}-blue`]: blue,
    [name]: `var(${name}-red) var(${name}-green) var(${name}-blue)`,
  };
}
