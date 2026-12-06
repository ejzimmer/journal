import { useId } from 'react';

import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { createYarnDraft, getStitchPatterns, YarnDraft } from './projectDraft';
import { YarnFields } from './YarnFields';
import { Craft } from '../projects/types';

type YarnFieldListProps = {
  yarns: YarnDraft[];
  craft?: Craft;
  onChange: (yarns: YarnDraft[]) => void;
};

export function YarnFieldList({ yarns, craft, onChange }: YarnFieldListProps) {
  const labelId = useId();

  const stitchPatterns = getStitchPatterns(yarns);

  const updateYarn = (updatedYarn: YarnDraft) =>
    onChange(
      yarns.map((yarn) => (yarn.id === updatedYarn.id ? updatedYarn : yarn)),
    );

  return (
    <div
      className="edit-field yarn-field-list"
      role="group"
      aria-labelledby={labelId}
    >
      <span id={labelId} className="field-label">
        Yarn
      </span>
      {yarns.map((yarn) => (
        <YarnFields
          key={yarn.id}
          yarn={yarn}
          stitchPatterns={stitchPatterns}
          craft={craft}
          onChange={updateYarn}
          onRemove={() => onChange(yarns.filter(({ id }) => id !== yarn.id))}
        />
      ))}
      <IconButton
        className="round-button add-button"
        label="Add yarn"
        onClick={() => onChange([...yarns, createYarnDraft()])}
      >
        <PlusIcon width="20" />
      </IconButton>
    </div>
  );
}
