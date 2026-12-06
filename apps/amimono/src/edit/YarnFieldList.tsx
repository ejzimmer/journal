import { createYarnDraft, getStitchPatterns, YarnDraft } from './projectDraft';
import { YarnFields } from './YarnFields';
import { AddYarnPicker } from './AddYarnPicker';
import { Craft } from '../projects/types';

type YarnFieldListProps = {
  yarns: YarnDraft[];
  craft?: Craft;
  onChange: (yarns: YarnDraft[]) => void;
};

export function YarnFieldList({ yarns, craft, onChange }: YarnFieldListProps) {
  const stitchPatterns = getStitchPatterns(yarns);

  const updateYarn = (updatedYarn: YarnDraft) =>
    onChange(
      yarns.map((yarn) => (yarn.id === updatedYarn.id ? updatedYarn : yarn)),
    );

  return (
    <div className="edit-field yarn-field-list" role="group" aria-label="Yarns">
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
      <AddYarnPicker
        onAdd={(yarnName) => onChange([...yarns, createYarnDraft(yarnName)])}
      />
    </div>
  );
}
