import { IconLink } from 'shared/controls/IconLink';
import { ExternalLinkIcon } from 'shared/icons/ExternalLink';

const RAVELRY_YARN_URL = 'https://www.ravelry.com/yarns/library/';

type RavelryYarnLinkProps = {
  permalink: string;
};

export function RavelryYarnLink({ permalink }: RavelryYarnLinkProps) {
  return (
    <IconLink
      className="round-button"
      label="Open on Ravelry"
      href={`${RAVELRY_YARN_URL}${permalink}`}
    >
      <ExternalLinkIcon width="18" />
    </IconLink>
  );
}
