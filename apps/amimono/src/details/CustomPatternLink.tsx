import { createPatternHref } from '../navigation/routes';

type CustomPatternLinkProps = {
  id: string;
  name: string;
};

export function CustomPatternLink({ id, name }: CustomPatternLinkProps) {
  return <a href={createPatternHref(id)}>{name}</a>;
}
