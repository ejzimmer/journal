import { EmojiCheckbox } from 'shared/controls/EmojiCheckbox';
import { FormControl } from 'shared/controls/FormControl';
import { MagnifyingGlassIcon } from 'shared/icons/MagnifyingGlass';
import { XIcon } from 'shared/icons/X';
import { Category } from '../../types';

type ProjectsFilterProps = {
  categories: Category[];
  checkedCategories: Category[];
  onChangeCategories: (categories: Category[]) => void;
  search: string;
  onChangeSearch: (search: string) => void;
};

export function ProjectsFilter({
  categories,
  checkedCategories,
  onChangeCategories,
  search,
  onChangeSearch,
}: ProjectsFilterProps) {
  const toggleCategory = (category: Category) =>
    onChangeCategories(
      checkedCategories.includes(category)
        ? checkedCategories.filter((checked) => checked !== category)
        : [...checkedCategories, category],
    );

  return (
    <div className="projects-filter">
      <div className="category-filter">
        {categories.map((category) => (
          <EmojiCheckbox
            key={category}
            emoji={category}
            isChecked={checkedCategories.includes(category)}
            onChange={() => toggleCategory(category)}
            label={`Filter by ${category}`}
          />
        ))}
        <button
          className="icon ghost"
          aria-label="Clear filters"
          style={{ marginInlineEnd: '8px' }}
          onClick={() => {
            onChangeCategories([]);
            onChangeSearch('');
          }}
        >
          <XIcon width=".6em" colour="var(--body-colour-mid)" />
        </button>
      </div>
      <div className="project-search">
        <MagnifyingGlassIcon width="18px" colour="var(--body-colour-mid)" />
        <FormControl
          type="search"
          label="Search projects"
          hideLabel
          value={search}
          onChange={onChangeSearch}
        />
      </div>
    </div>
  );
}
