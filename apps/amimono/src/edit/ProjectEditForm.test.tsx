import { screen, within } from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

import { findCard, renderHomePage } from '../homePageTestUtils';

const seed = {
  projects: {
    cardigan: {
      id: 'cardigan',
      description: 'Cardigan',
      type: 'cardigan',
      craft: 'knitting',
      pattern: {
        name: 'Telja Cardigan',
        url: 'https://www.ravelry.com/patterns/library/telja-cardigan',
      },
      yarns: {
        tweed: {
          id: 'tweed',
          name: 'Felted Tweed',
          position: 1,
          colourways: {
            mineral: {
              id: 'mineral',
              name: 'Mineral',
              skeins: 1.5,
              dyeLot: '0917',
              position: 1,
            },
          },
          gauges: {
            stocking: {
              id: 'stocking',
              stitches: 22,
              rows: 30,
              needleMm: 4,
              position: 1,
            },
          },
        },
      },
      subtasks: {
        swatch: {
          id: 'swatch',
          description: 'Swatch',
          status: 'done',
          position: 1,
        },
      },
    },
    hat: { id: 'hat', description: 'Hat', type: 'hat' },
  },
  lists: {
    priority: { cardigan: { id: 'cardigan', position: 1 } },
    future: { hat: { id: 'hat', position: 1 } },
  },
};

async function openEditForm(user: UserEvent, projectName: string) {
  const card = within(findCard(projectName));
  await user.click(card.getByRole('button', { name: 'Expand project' }));
  await user.click(card.getByRole('button', { name: 'Edit project' }));
}

describe('editing a project', () => {
  describe('when the form opens', () => {
    it('selects the current type', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');
      const form = within(screen.getByRole('form', { name: 'Edit project' }));

      await user.click(form.getByRole('combobox', { name: 'Type' }));

      expect(
        form.getByRole('option', { name: 'Cardigan', selected: true }),
      ).toBeInTheDocument();
    });

    it('fills in the current details', async () => {
      const { user } = renderHomePage(seed);

      await openEditForm(user, 'Cardigan');

      expect(
        within(screen.getByRole('form', { name: 'Edit project' })).getByRole(
          'radio',
          { name: 'Knitting' },
        ),
      ).toBeChecked();
      expect(screen.getByRole('combobox', { name: 'Pattern' })).toHaveValue(
        'https://www.ravelry.com/patterns/library/telja-cardigan',
      );
      expect(screen.getByRole('combobox', { name: 'Yarn name' })).toHaveValue(
        'Felted Tweed',
      );
      expect(screen.getByRole('spinbutton', { name: 'Skeins' })).toHaveValue(
        1.5,
      );
      expect(
        screen.getByRole('spinbutton', { name: 'Needle size in mm' }),
      ).toHaveValue(4);
    });

    describe('when a yarn has no colourways or gauges', () => {
      it('offers an empty colourway and gauge to fill in', async () => {
        const { user } = renderHomePage({
          ...seed,
          projects: {
            ...seed.projects,
            cardigan: {
              ...seed.projects.cardigan,
              yarns: {
                tweed: { id: 'tweed', name: 'Felted Tweed', position: 1 },
              },
            },
          },
        });

        await openEditForm(user, 'Cardigan');

        expect(screen.getByRole('textbox', { name: 'Colourway' })).toHaveValue(
          '',
        );
        expect(
          screen.getByRole('spinbutton', { name: 'Needle size in mm' }),
        ).toHaveValue(null);
      });
    });
  });

  describe('choosing a stitch pattern', () => {
    describe('for a knitting project', () => {
      it('starts at stocking stitch', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Cardigan');

        expect(
          screen.getByRole('combobox', { name: 'Stitch pattern' }),
        ).toHaveValue('stocking stitch');
      });
    });

    describe('for a crochet project', () => {
      it('starts at double crochet', async () => {
        const { user } = renderHomePage({
          ...seed,
          projects: {
            ...seed.projects,
            cardigan: { ...seed.projects.cardigan, craft: 'crochet' },
          },
        });
        await openEditForm(user, 'Cardigan');

        expect(
          screen.getByRole('combobox', { name: 'Stitch pattern' }),
        ).toHaveValue('double crochet');
      });
    });

    describe('when the craft changes to crochet', () => {
      it('switches the default to double crochet', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Cardigan');

        await user.click(
          within(screen.getByRole('form', { name: 'Edit project' })).getByRole(
            'radio',
            { name: 'Crochet' },
          ),
        );

        expect(
          screen.getByRole('combobox', { name: 'Stitch pattern' }),
        ).toHaveValue('double crochet');
      });
    });

    it('offers the stitch patterns of the other gauges', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.type(
        screen.getByRole('combobox', { name: 'Stitch pattern' }),
        'seed stitch{Enter}',
      );
      await user.click(screen.getByRole('button', { name: 'Add gauge' }));
      const [, newPattern] = screen.getAllByRole('combobox', {
        name: 'Stitch pattern',
      });
      await user.click(newPattern);

      expect(
        screen.getAllByRole('option').map((option) => option.textContent),
      ).toEqual(['stocking stitch', 'seed stitch']);
    });
  });

  describe('saving', () => {
    it('returns focus to the edit button', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(
        within(findCard('Cardigan')).getByRole('button', {
          name: 'Edit project',
        }),
      ).toHaveFocus();
    });

    it('shows the new type on the card, with its subtasks kept', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      const form = within(screen.getByRole('form', { name: 'Edit project' }));
      await user.click(form.getByRole('combobox', { name: 'Type' }));
      await user.click(form.getByRole('option', { name: 'Jumper' }));
      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      const card = within(findCard('Cardigan'));
      expect(card.getByRole('img', { name: 'Jumper' })).toBeInTheDocument();
      expect(card.getByRole('checkbox', { name: 'Swatch done' })).toBeChecked();
    });

    it('shows the chosen craft on the card', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Hat');

      await user.click(
        within(screen.getByRole('form', { name: 'Edit project' })).getByRole(
          'radio',
          { name: 'Crochet' },
        ),
      );
      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(
        within(findCard('Hat')).getByRole('img', { name: 'Crochet' }),
      ).toBeInTheDocument();
    });

    it('adds a new yarn after the existing ones', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.type(
        screen.getByRole('combobox', { name: 'Add yarn' }),
        'Kid-Silk',
      );
      await user.click(screen.getByRole('option', { name: 'Kid-Silk' }));
      await user.type(
        screen.getAllByRole('textbox', { name: 'Colourway' })[1],
        'Beige',
      );
      await user.type(
        screen.getAllByRole('spinbutton', { name: 'Skeins' })[1],
        '3',
      );
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      const card = within(findCard('Cardigan'));
      await user.click(card.getByRole('button', { name: 'Details' }));

      expect(
        card
          .getAllByText(/Felted Tweed|Kid-Silk/)
          .map((yarnName) => yarnName.textContent),
      ).toEqual(['Felted Tweed', 'Kid-Silk']);
      expect(card.getByRole('img', { name: '3 skeins' })).toBeInTheDocument();
    });

    it('adds a new colourway after the existing ones', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.click(screen.getByRole('button', { name: 'Add colourway' }));
      await user.type(
        screen.getAllByRole('textbox', { name: 'Colourway' })[1],
        'Ancient',
      );
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      const card = within(findCard('Cardigan'));
      await user.click(card.getByRole('button', { name: 'Details' }));

      expect(
        card
          .getAllByText(/Mineral|Ancient/)
          .map((colourway) => colourway.textContent),
      ).toEqual(['Mineral', 'Ancient']);
    });

    it('removes a yarn when its remove button is clicked', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.click(screen.getByRole('button', { name: 'Remove yarn' }));
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      await user.click(
        within(findCard('Cardigan')).getByRole('button', {
          name: 'Edit project',
        }),
      );

      expect(
        within(screen.getByRole('group', { name: 'Yarns' })).getByRole(
          'combobox',
        ),
      ).toHaveAccessibleName('Add yarn');
    });

    it('removes a yarn whose fields are all cleared', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.clear(screen.getByRole('combobox', { name: 'Yarn name' }));
      await user.clear(screen.getByRole('textbox', { name: 'Colourway' }));
      await user.clear(screen.getByRole('spinbutton', { name: 'Skeins' }));
      await user.clear(screen.getByRole('textbox', { name: 'Dye lot' }));
      await user.clear(
        screen.getByRole('spinbutton', { name: 'Stitches per 10 cm' }),
      );
      await user.clear(
        screen.getByRole('spinbutton', { name: 'Rows per 10 cm' }),
      );
      await user.clear(
        screen.getByRole('spinbutton', { name: 'Needle size in mm' }),
      );
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      await user.click(
        within(findCard('Cardigan')).getByRole('button', {
          name: 'Edit project',
        }),
      );

      expect(
        within(screen.getByRole('group', { name: 'Yarns' })).getByRole(
          'combobox',
        ),
      ).toHaveAccessibleName('Add yarn');
    });

    it('adds details to a project that had none', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Hat');

      await user.type(
        screen.getByRole('combobox', { name: 'Pattern' }),
        'Fair Isle tam',
      );
      await user.type(
        screen.getByRole('combobox', { name: 'Add yarn' }),
        'Jamieson',
      );
      await user.click(screen.getByRole('option', { name: 'Jamieson' }));
      await user.type(
        screen.getByRole('spinbutton', { name: 'Needle size in mm' }),
        '3.25',
      );
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      const card = within(findCard('Hat'));
      await user.click(card.getByRole('button', { name: 'Details' }));

      expect(card.getByText('Fair Isle tam')).toBeInTheDocument();
      expect(card.getByText('3.25mm')).toBeInTheDocument();
    });

    describe('when the pattern is a Ravelry link', () => {
      it('links the pattern under the name from the link', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Hat');

        await user.type(
          screen.getByRole('combobox', { name: 'Pattern' }),
          'https://www.ravelry.com/patterns/library/lucca-hat',
        );
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        const card = within(findCard('Hat'));
        await user.click(card.getByRole('button', { name: 'Details' }));

        expect(card.getByRole('link', { name: 'Lucca Hat' })).toHaveAttribute(
          'href',
          'https://www.ravelry.com/patterns/library/lucca-hat',
        );
      });
    });

    describe('when the pattern is some other link', () => {
      it('links the pattern under the link itself', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Hat');

        await user.type(
          screen.getByRole('combobox', { name: 'Pattern' }),
          'https://example.com/tam',
        );
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        const card = within(findCard('Hat'));
        await user.click(card.getByRole('button', { name: 'Details' }));

        expect(
          card.getByRole('link', { name: 'https://example.com/tam' }),
        ).toHaveAttribute('href', 'https://example.com/tam');
      });
    });

    describe('when a yarn gets a second gauge', () => {
      it('shows both gauges with the yarn', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Cardigan');

        await user.click(screen.getByRole('button', { name: 'Add gauge' }));
        const [, ribbing] = within(
          screen.getByRole('group', { name: 'Gauge' }),
        ).getAllByRole('spinbutton', { name: 'Needle size in mm' });
        await user.type(ribbing, '3.25');
        const [, ribbingPattern] = screen.getAllByRole('combobox', {
          name: 'Stitch pattern',
        });
        await user.type(ribbingPattern, '2x2 rib{Enter}');
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        const card = within(findCard('Cardigan'));
        await user.click(card.getByRole('button', { name: 'Details' }));

        expect(card.getByText('4mm')).toBeInTheDocument();
        expect(card.getByText('3.25mm')).toBeInTheDocument();
        expect(card.getByText('2x2 rib')).toBeInTheDocument();
      });
    });

    describe('when a gauge has no needle size', () => {
      it('keeps the stitches and rows', async () => {
        const { user } = renderHomePage(seed);
        await openEditForm(user, 'Cardigan');

        await user.clear(
          screen.getByRole('spinbutton', { name: 'Needle size in mm' }),
        );
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        const card = within(findCard('Cardigan'));
        await user.click(card.getByRole('button', { name: 'Details' }));

        expect(
          card.getByRole('img', {
            name: 'Gauge: 22 stitches and 30 rows per 10 cm',
          }),
        ).toBeInTheDocument();
      });
    });
  });

  describe('cancelling', () => {
    it('throws away the changes', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      const form = within(screen.getByRole('form', { name: 'Edit project' }));
      await user.click(form.getByRole('combobox', { name: 'Type' }));
      await user.click(form.getByRole('option', { name: 'Jumper' }));
      await user.click(screen.getByRole('button', { name: 'Cancel changes' }));

      expect(
        within(findCard('Cardigan')).getByRole('img', { name: 'Cardigan' }),
      ).toBeInTheDocument();
    });

    it('returns focus to the edit button', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');

      await user.click(screen.getByRole('button', { name: 'Cancel changes' }));

      expect(
        within(findCard('Cardigan')).getByRole('button', {
          name: 'Edit project',
        }),
      ).toHaveFocus();
    });
  });

  describe('deleting', () => {
    it('removes the project once confirmed', async () => {
      const { user } = renderHomePage(seed);
      await openEditForm(user, 'Cardigan');
      const form = screen.getByRole('form', { name: 'Edit project' });

      await user.click(screen.getByRole('button', { name: 'Delete project' }));
      await user.click(
        screen.getByRole('button', { name: 'Confirm delete project' }),
      );

      expect(form).not.toBeInTheDocument();
      expect(
        screen
          .getAllByRole('listitem')
          .map(
            (card) =>
              within(card).getByRole('button', { name: 'Project name' })
                .textContent,
          ),
      ).toEqual(['Hat']);
    });
  });
});
