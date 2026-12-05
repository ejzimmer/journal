import { useId } from 'react';

import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { createYarnDraft, listStitchPatterns, YarnDraft } from './projectDraft';
import { YarnFields } from './YarnFields';
import { StitchPatternChoices } from '../projects/stitchPatterns';

type YarnFieldListProps = {
  yarns: YarnDraft[];
  defaultStitchPattern: string;
  onChange: (yarns: YarnDraft[]) => void;
};

export function YarnFieldList({
  yarns,
  defaultStitchPattern,
  onChange,
}: YarnFieldListProps) {
  const labelId = useId();

  const stitchPatternChoices: StitchPatternChoices = {
    defaultPattern: defaultStitchPattern,
    otherPatterns: listStitchPatterns(yarns),
  };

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
          stitchPatternChoices={stitchPatternChoices}
          onChange={updateYarn}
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
