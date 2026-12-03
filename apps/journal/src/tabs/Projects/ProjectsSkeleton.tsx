import { CSSProperties } from 'react';
import './ProjectsSkeleton.css';

const QUEUE_CARD_COUNT = 2;
const FUTURE_CARD_WIDTHS = [220, 260, 190, 240, 210];

export function ProjectsSkeleton() {
  return (
    <div className="project-sections" aria-hidden="true">
      <ul className="project-list project-queue">
        {Array.from({ length: QUEUE_CARD_COUNT }, (_, index) => (
          <li key={index} className="project-skeleton in-progress" />
        ))}
      </ul>
      <ul className="project-list ready-projects">
        {FUTURE_CARD_WIDTHS.map((width, index) => (
          <li
            key={index}
            className="project-skeleton"
            style={{ '--skeleton-width': `${width}px` } as CSSProperties}
          />
        ))}
      </ul>
    </div>
  );
}
