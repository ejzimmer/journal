import { Link } from 'react-router-dom';
import { createPatternPath } from '../navigation/paths';

type CustomPatternLinkProps = {
  id: string;
  name: string;
};

export function CustomPatternLink({ id, name }: CustomPatternLinkProps) {
  return <Link to={createPatternPath(id)}>{name}</Link>;
}
