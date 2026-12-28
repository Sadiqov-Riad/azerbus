// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSearchForm } from '../../hooks/useSearchForm';
import type { SearchQuery } from '../../lib/search';
import { renderComponent } from '../../test/render';
import SearchForm from './SearchForm';

function Harness({ initial }: { initial?: Partial<SearchQuery> }) {
  return <SearchForm search={useSearchForm(initial)} />;
}

const from = () => screen.getByRole('combobox', { name: 'From' });
const to = () => screen.getByRole('combobox', { name: 'To' });
/** Not `screen`: the choice of passengers has options too. */
const cities = (field: 'From' | 'To') => within(screen.getByRole('listbox', { name: field })).queryAllByRole('option');

describe('city field', () => {
  it('finds a city by any spelling and is fully usable from the keyboard', async () => {
    const { user } = renderComponent(<Harness />);

    await user.type(from(), 'gÄn');
    expect(cities('From')).toHaveLength(1);
    await user.keyboard('{Enter}');

    expect(from()).toHaveValue('Ganja');
    expect(from()).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves the highlight with the arrow keys', async () => {
    const { user } = renderComponent(<Harness />);

    await user.click(from());
    const [, second] = cities('From');
    await user.keyboard('{ArrowDown}');
    expect(from()).toHaveAttribute('aria-activedescendant', second.id);
    await user.keyboard('{Enter}');
    expect(from()).toHaveValue(second.textContent);
  });

  it('brings the previous city back on Escape', async () => {
    const { user } = renderComponent(<Harness initial={{ from: 'baku' }} />);

    await user.clear(from());
    await user.type(from(), 'she{Escape}');
    expect(from()).toHaveValue('Baku');
  });

  it('does not offer the city chosen on the other side', async () => {
    const { user } = renderComponent(<Harness initial={{ from: 'baku' }} />);

    await user.click(to());
    const names = cities('To').map((option) => option.textContent);
    expect(names).toContain('Ganja');
    expect(names).not.toContain('Baku');
  });

  it('says so when nothing matches', async () => {
    const { user } = renderComponent(<Harness />);

    await user.type(from(), 'Paris');
    expect(screen.getByText('No matching city')).toBeInTheDocument();
  });
});

describe('search form', () => {
  it('swaps the cities', async () => {
    const { user } = renderComponent(<Harness initial={{ from: 'baku', to: 'sheki' }} />);

    await user.click(screen.getByRole('button', { name: 'Swap cities' }));
    expect(from()).toHaveValue('Sheki');
    expect(to()).toHaveValue('Baku');
  });

  it('explains what is missing and moves the focus there', async () => {
    const { user } = renderComponent(<Harness initial={{ from: 'baku' }} />);

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('alert')).toHaveTextContent("Choose where you're travelling from and to.");
    expect(to()).toHaveFocus();
    expect(to()).toBeInvalid();
    expect(from()).toBeValid();
  });
});
