import { Craft, ProjectType } from './types';

export function canLinkJumperPattern(type: ProjectType, craft?: Craft) {
  return type !== 'socks' && (craft === undefined || craft === 'knitting');
}
