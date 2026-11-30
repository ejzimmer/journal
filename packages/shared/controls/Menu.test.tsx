import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Menu, MenuHandle } from './Menu';

function renderMenu() {
  const ref = createRef<MenuHandle>();
  render(
    <Menu
      ref={ref}
      trigger={(props) => (
        <button {...props} aria-label="open menu">
          open
        </button>
      )}
    >
      {() => <Menu.Action onClick={() => {}}>action</Menu.Action>}
    </Menu>,
  );
  return ref;
}

describe('Menu', () => {
  describe('when the trigger is clicked', () => {
    it('reports itself as open', async () => {
      const ref = renderMenu();

      await userEvent.click(screen.getByRole('button', { name: 'open menu' }));

      expect(ref.current?.isOpen()).toBe(true);
    });
  });

  describe('when it is reopened from its trigger', () => {
    it('shows the menu', () => {
      const ref = renderMenu();
      const menu = screen.getByRole('menu', { hidden: true });

      ref.current?.reopen(screen.getByRole('button', { name: 'open menu' }));

      expect(menu).toBeVisible();
    });
  });
});
