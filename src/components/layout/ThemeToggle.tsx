import { useTranslation } from 'react-i18next';
import { LuMoon, LuSun } from 'react-icons/lu';
import { toggleTheme } from '../../lib/theme';

/**
 * Both states are in the HTML and CSS shows the right one. The finished HTML is the same for everybody, so
 * React cannot know the theme before hydration, but the stylesheet does.
 */
export default function ThemeToggle() {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={(event) => {
        // Measured, because a click made with the keyboard has no coordinates.
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: left + width / 2, y: top + height / 2 });
      }}
      className="grid size-11 place-items-center rounded-md text-ink-700 transition-colors hover:bg-ink-900/8 hover:text-ink-900 lg:size-10"
    >
      <span className="dark:hidden">
        <LuMoon className="size-5" aria-hidden />
        <span className="sr-only">{t('common.darkTheme')}</span>
      </span>
      <span className="hidden dark:block">
        <LuSun className="size-5" aria-hidden />
        <span className="sr-only">{t('common.lightTheme')}</span>
      </span>
    </button>
  );
}
