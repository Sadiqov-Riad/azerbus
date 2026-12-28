// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSearchForm } from '../../hooks/useSearchForm';
import { MAX_PASSENGERS, type SearchQuery } from '../../lib/search';
import { renderComponent } from '../../test/render';
import SearchForm from './SearchForm';

function Harness({ initial }: { initial?: Partial<SearchQuery> }) {
  return <SearchForm search={useSearchForm(initial)} />;
}

const from = () => screen.getByRole('combobox', { name: 'From' });
const to = () => screen.getByRole('combobox', { name: 'To' });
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

describe('passenger field', () => {
  const count = () => screen.getByRole('spinbutton', { name: 'Passengers' });
  const add = () => screen.getByRole('button', { name: 'Add a passenger' });
  const remove = () => screen.getByRole('button', { name: 'Remove a passenger' });

  it('counts with the buttons and stops at the limits', async () => {
    const { user } = renderComponent(<Harness />);

    expect(count()).toHaveValue('1');
    expect(remove()).toHaveAttribute('aria-disabled', 'true');
    await user.click(remove());
    expect(count()).toHaveValue('1');

    for (let clicks = 0; clicks < MAX_PASSENGERS + 1; clicks++) await user.click(add());
    expect(count()).toHaveValue(String(MAX_PASSENGERS));
    expect(add()).toHaveAttribute('aria-disabled', 'true');
    expect(add()).toHaveFocus();

    await user.click(remove());
    expect(count()).toHaveValue(String(MAX_PASSENGERS - 1));
  });

  it.each([
    ['3', '3'],
    ['24', '4'],
    ['9', String(MAX_PASSENGERS)],
    ['0', '1'],
    ['a', '1'],
    ['{Backspace}5', '5'],
    ['{ArrowUp}{ArrowUp}', '3'],
    ['{End}{ArrowDown}', String(MAX_PASSENGERS - 1)],
  ])('typing %s gives %s', async (keys, expected) => {
    const { user } = renderComponent(<Harness />);

    await user.click(count());
    await user.keyboard(keys);
    expect(count()).toHaveValue(expected);
  });

  it('brings the number back when it is left empty', async () => {
    const { user } = renderComponent(<Harness initial={{ passengers: 4 }} />);

    await user.clear(count());
    expect(count()).toHaveValue('');
    await user.tab();
    expect(count()).toHaveValue('4');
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
