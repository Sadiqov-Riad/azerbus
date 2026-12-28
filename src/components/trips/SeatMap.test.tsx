// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { allSeats, BUS_CLASSES } from '../../lib/trips';
import { renderComponent } from '../../test/render';
import SeatMap from './SeatMap';

it.each(BUS_CLASSES)('draws every seat of the %s bus once', (busClass) => {
  renderComponent(<SeatMap busClass={busClass} taken={new Set()} selected={[]} onToggle={vi.fn()} />);
  expect(screen.getAllByRole('button', { name: /^Seat/ })).toHaveLength(allSeats(busClass).length);
});

it('tells free, chosen and taken seats apart without colour', async () => {
  const onToggle = vi.fn();
  const { user } = renderComponent(<SeatMap busClass="standard" taken={new Set(['1A'])} selected={['1B']} onToggle={onToggle} />);

  expect(screen.getByRole('button', { name: 'Seat 1B, selected' })).toHaveAttribute('aria-pressed', 'true');

  const taken = screen.getByRole('button', { name: 'Seat 1A, taken' });
  expect(taken).toBeDisabled();
  await user.click(taken);
  expect(onToggle).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Seat 1C, available' }));
  expect(onToggle).toHaveBeenCalledWith('1C');
});
