// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { prefetchOnIntent, prefetchPage } from './prefetch';

const page = () => ({ Component: () => null });

describe('prefetching', () => {
  it('loads only the page at the address and survives a failure', async () => {
    const faq = vi.fn().mockRejectedValue(new Error('offline'));
    const terms = vi.fn().mockResolvedValue(page());
    await prefetchPage([{ path: 'faq', lazy: faq }, { path: 'terms', lazy: terms }], '/en/faq', '/en');
    expect(faq).toHaveBeenCalledOnce();
    expect(terms).not.toHaveBeenCalled();
  });

  it('starts when a link of this site is pointed at', () => {
    const faq = vi.fn().mockResolvedValue(page());
    prefetchOnIntent([{ path: 'faq', lazy: faq }], '/en');
    document.body.innerHTML = '<a href="/en/faq"><b>Help</b></a><a href="https://example.com/en/faq">Other site</a><p>Text</p>';

    for (const selector of ['p', 'a:nth-of-type(2)']) document.querySelector(selector)!.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(faq).not.toHaveBeenCalled();
    document.querySelector('b')!.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(faq).toHaveBeenCalledOnce();
  });
});
