// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { currentTheme, toggleTheme, watchTheme } from './theme';

const html = readFileSync('index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
const bar = () => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content;

let systemDark = false;
const systemListeners: Array<() => void> = [];
window.matchMedia = ((query: string) => ({
  matches: query.includes('dark') && systemDark,
  addEventListener: (_: string, listener: () => void) => systemListeners.push(listener),
})) as unknown as typeof window.matchMedia;

/** What the browser does before React starts. */
const openPage = () => {
  document.head.innerHTML = '<meta name="theme-color" content="#d3e4ec">';
  new Function(script)();
};

beforeEach(() => {
  localStorage.clear();
  systemDark = false;
});

describe('theme', () => {
  it('follows the system on the first visit', () => {
    openPage();
    expect(currentTheme()).toBe('light');
    systemDark = true;
    openPage();
    expect(currentTheme()).toBe('dark');
    expect(bar()).toBe('#091921');
  });

  it('remembers a choice, which wins over the system', () => {
    openPage();
    toggleTheme({ x: 0, y: 0 });
    expect(currentTheme()).toBe('dark');
    openPage();
    expect(currentTheme()).toBe('dark');

    toggleTheme({ x: 0, y: 0 });
    systemDark = true;
    openPage();
    expect(currentTheme()).toBe('light');
    expect(bar()).toBe('#d3e4ec');
  });

  it('changes with the system and with another tab', () => {
    openPage();
    watchTheme();
    systemDark = true;
    systemListeners.forEach((listener) => listener());
    expect(currentTheme()).toBe('dark');

    localStorage.setItem('azerbus:theme', 'light');
    window.dispatchEvent(new StorageEvent('storage', { key: 'azerbus:theme' }));
    expect(currentTheme()).toBe('light');
  });

  it('works when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(openPage).not.toThrow();
    expect(() => toggleTheme({ x: 0, y: 0 })).not.toThrow();
    vi.restoreAllMocks();
  });
});
