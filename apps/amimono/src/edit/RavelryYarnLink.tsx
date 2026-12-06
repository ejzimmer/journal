import { IconLink } from 'shared/controls/IconLink';
import { ExternalLinkIcon } from 'shared/icons/ExternalLink';

import './RavelryYarnLink.css';

const RAVELRY_YARN_URL = 'https://www.ravelry.com/yarns/library/';

type RavelryYarnLinkProps = {
  permalink: string;
};

export function RavelryYarnLink({ permalink }: RavelryYarnLinkProps) {
  return (
    <IconLink
      className="ravelry-yarn-link"
      label="Open on Ravelry"
      href={`${RAVELRY_YARN_URL}${permalink}`}
    >
      <ExternalLinkIcon width="20" strokeWidth="1.5" />
    </IconLink>
  );
}
