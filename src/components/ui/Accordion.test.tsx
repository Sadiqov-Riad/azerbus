// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../../test/render';

it('the FAQ opens one answer at a time', async () => {
  const { user } = renderApp('/faq');
  const [first, second] = await screen.findAllByRole('button', { name: /\?$/ });

  await user.click(second);
  expect(second).toHaveAttribute('aria-expanded', 'true');
  expect(first).toHaveAttribute('aria-expanded', 'false');
  await user.click(second);
  expect(second).toHaveAttribute('aria-expanded', 'false');
});
