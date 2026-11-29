import { ComponentProps } from 'react';
import { IconButton } from 'shared/controls/IconButton';

import './FormActionButton.css';

type FormActionButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'className'
> & {
  primary?: boolean;
};

export function FormActionButton({
  primary = false,
  ...buttonProps
}: FormActionButtonProps) {
  return (
    <IconButton
      {...buttonProps}
      className={primary ? 'form-action-button primary' : 'form-action-button'}
    />
  );
}
