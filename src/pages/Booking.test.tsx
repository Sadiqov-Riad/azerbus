// @vitest-environment jsdom
import { act, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { signInAsDemo } from '../lib/auth';
import { addBooking, bookingsStore, takenSeats } from '../lib/bookings';
import { addDays, todayISO } from '../lib/dates';
import { allSeats, getTrips, type Trip } from '../lib/trips';
import { renderApp } from '../test/render';

type User = ReturnType<typeof renderApp>['user'];

const SLOW = { timeout: 4000 };
const continueButton = () => screen.getByRole('button', { name: 'Continue' });
const freeSeats = (trip: Trip) => allSeats(trip.busClass).filter((seat) => !takenSeats(trip, bookingsStore.get()).has(seat));

let trip: Trip;
beforeEach(() => {
  trip = getTrips('baku', 'ganja', addDays(todayISO(), 3)).find((item) => freeSeats(item).length >= 4)!;
});

const open = (passengers = 1, step = '') => renderApp(`/booking/${trip.id}?passengers=${passengers}${step}`);

async function pickSeats(user: User, seats: string[]) {
  for (const seat of seats) await user.click(await screen.findByRole('button', { name: `Seat ${seat}, available` }));
  await user.click(continueButton());
}

async function fillPassengers(user: User, names: string[]) {
  const fields = await screen.findAllByLabelText('Full name');
  for (const [index, name] of names.entries()) {
    await user.clear(fields[index]);
    await user.type(fields[index], name);
  }
  await user.clear(screen.getByLabelText('Email'));
  await user.type(screen.getByLabelText('Email'), 'leyla@example.com');
  await user.type(screen.getByLabelText('Phone number'), '+994501234567');
  await user.click(continueButton());
}

async function pay(user: User) {
  await user.click(await screen.findByRole('button', { name: 'Fill test card' }));
  await user.click(screen.getByRole('button', { name: /^Pay/ }));
}

describe('buying a ticket', () => {
  // The longest test: it types everything a buyer types, which takes a while on a busy machine.
  it('goes from the seats to a saved ticket, signing in on the way', { timeout: 15_000 }, async () => {
    const { user, router } = open(2);
    const seats = freeSeats(trip).slice(0, 2);

    await pickSeats(user, seats);
    await fillPassengers(user, ['Leyla Aliyeva', 'Murad Aliyev']);

    // Paying needs an account; the dialog signs in and leaves the booking as it was.
    await screen.findByRole('heading', { name: 'Sign in to complete your booking' });
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sign in' }));
    await user.click(await screen.findByRole('button', { name: 'Try the demo account' }, SLOW));
    await pay(user);

    expect(await screen.findByRole('heading', { name: 'Booking confirmed!' }, SLOW)).toBeInTheDocument();
    const [booking] = bookingsStore.get();
    expect(booking).toMatchObject({ tripId: trip.id, status: 'confirmed', total: trip.price * 2, userId: 'demo' });
    expect(booking.passengers).toEqual([
      { seat: seats[0], name: 'Leyla Aliyeva' },
      { seat: seats[1], name: 'Murad Aliyev' },
    ]);
    expect(router.state.location.pathname).toBe(`/en/booking/confirmed/${booking.id}`);
  });

  it('never sells a seat that somebody else buys during the payment', async () => {
    const buyer = signInAsDemo();
    const { user } = open();
    const [seat] = freeSeats(trip);

    await pickSeats(user, [seat]);
    await fillPassengers(user, ['Leyla Aliyeva']);
    await pay(user);
    // What another tab does while this one shows "Processing payment…".
    act(() => {
      addBooking({ userId: buyer.id, trip, passengers: [{ seat, name: 'Faster Person' }], contact: { email: 'a@b.az', phone: '' } });
    });

    expect(await screen.findByRole('heading', { name: 'Choose your seats' }, SLOW)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Just sold to someone else: ${seat}`))).toBeInTheDocument();
    expect(continueButton()).toBeDisabled();
    expect(bookingsStore.get()).toHaveLength(1);
  });

  it('points at the first mistake in the passenger details', async () => {
    const { user } = open();
    await pickSeats(user, freeSeats(trip).slice(0, 1));
    await screen.findByLabelText('Full name');

    await user.click(continueButton());
    expect(screen.getByLabelText('Full name')).toHaveFocus();
    expect(screen.getByLabelText('Full name')).toHaveAccessibleDescription("Enter the passenger's full name.");
    expect(screen.getByLabelText('Phone number')).toBeInvalid();
  });

  it('does not accept a wrong card', async () => {
    signInAsDemo();
    const { user } = open();
    await pickSeats(user, freeSeats(trip).slice(0, 1));
    await fillPassengers(user, ['Leyla Aliyeva']);

    await user.type(await screen.findByLabelText('Card number'), '4242424242424241');
    await user.click(screen.getByRole('button', { name: /^Pay/ }));
    expect(screen.getByLabelText('Card number')).toHaveAccessibleDescription('Enter a valid card number.');
    expect(bookingsStore.get()).toHaveLength(0);
  });
});

describe('the steps', () => {
  it('cannot be skipped through the address', async () => {
    const { router } = open(1, '&step=payment');
    expect(await screen.findByRole('heading', { name: 'Choose your seats' })).toBeInTheDocument();
    await waitFor(() => expect(router.state.location.search).toBe('?passengers=1'));
  });

  it('go back one at a time and keep what was entered', async () => {
    signInAsDemo();
    const { user, router } = open();
    await pickSeats(user, freeSeats(trip).slice(0, 1));
    await fillPassengers(user, ['Leyla Aliyeva']);
    await screen.findByRole('heading', { name: 'Payment' });

    await act(() => router.navigate(-1));
    expect(await screen.findByLabelText('Full name')).toHaveValue('Leyla Aliyeva');
    expect(screen.getByLabelText('Phone number')).toHaveValue('+994501234567');
  });
});

it('a trip that does not exist leads back to the search', async () => {
  renderApp('/booking/nonsense');
  expect(await screen.findByRole('heading', { level: 1, name: 'Trip not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Find another trip' })).toHaveAttribute('href', '/en/tickets');
});

it('a ticket can be cancelled under My tickets, and its seat is free again', async () => {
  const buyer = signInAsDemo();
  const [seat] = freeSeats(trip);
  const { id } = addBooking({ userId: buyer.id, trip, passengers: [{ seat, name: 'Leyla Aliyeva' }], contact: { email: 'a@b.az', phone: '' } });
  const { user } = renderApp('/account');

  await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
  await user.click(await screen.findByRole('button', { name: 'Yes, cancel booking' }));

  expect(await screen.findByText(`Booking ${id} cancelled. Your refund is on its way.`)).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /Cancelled/ })).toHaveTextContent('1');
  expect(freeSeats(trip)).toContain(seat);
});
