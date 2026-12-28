// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { renderComponent } from '../../test/render';
import Modal from './Modal';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <div id="app-shell">
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Question" description="Are you sure?">
        <button>Yes</button>
      </Modal>
    </div>
  );
}

it('keeps the focus inside, closes on Escape and gives the focus back', async () => {
  const { user } = renderComponent(<Harness />);
  const opener = screen.getByRole('button', { name: 'Open' });
  await user.click(opener);

  const dialog = screen.getByRole('dialog', { name: 'Question' });
  expect(dialog).toHaveAccessibleDescription('Are you sure?');
  // More presses than there are buttons: the focus has to wrap around.
  for (let press = 0; press < 5; press++) {
    await user.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  }

  await user.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(opener).toHaveFocus();
});
