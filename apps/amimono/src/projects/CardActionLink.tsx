import { ReactNode } from 'react';

import './CardActionButton.css';

type CardActionLinkProps = {
  children: ReactNode;
  href: string;
};

export function CardActionLink({ children, href }: CardActionLinkProps) {
  return (
    <a
      className="card-action-button"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}
