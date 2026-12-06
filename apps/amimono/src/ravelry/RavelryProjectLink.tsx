import { IconLink } from 'shared/controls/IconLink';
import { RavelryLogoIcon } from 'shared/icons/RavelryLogo';

import './RavelryProjectLink.css';

type RavelryProjectLinkProps = {
  href: string;
};

export function RavelryProjectLink({ href }: RavelryProjectLinkProps) {
  return (
    <IconLink
      className="ravelry-project-link"
      label="Open on Ravelry"
      href={href}
    >
      <RavelryLogoIcon width="24" />
    </IconLink>
  );
}
