import { FormControl } from 'shared/controls/FormControl';

import './ProjectNameField.css';
import { NON_BLANK_PATTERN } from '../projects/nonBlankPattern';
import { PROJECT_TYPES } from '../projects/projectTypes';
import { ProjectType } from '../projects/types';

type ProjectNameFieldProps = {
  formId: string;
  type: ProjectType;
  name: string;
  onChange: (name: string) => void;
};

export function ProjectNameField({
  formId,
  type,
  name,
  onChange,
}: ProjectNameFieldProps) {
  return (
    <div className="project-card-header project-name-field">
      <img
        className="project-type-icon"
        src={PROJECT_TYPES[type].icon}
        alt=""
      />
      <FormControl
        label="Name"
        hideLabel
        form={formId}
        value={name}
        onChange={onChange}
        required
        pattern={NON_BLANK_PATTERN}
        autoFocus
      />
    </div>
  );
}
