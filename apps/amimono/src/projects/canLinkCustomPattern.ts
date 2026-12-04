import { Craft, ProjectType } from './types';

export function canLinkCustomPattern(type: ProjectType, craft?: Craft) {
  return type !== 'socks' && (craft === undefined || craft === 'knitting');
}
