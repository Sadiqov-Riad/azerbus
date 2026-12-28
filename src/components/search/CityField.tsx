import { useId, useMemo, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuMapPin } from 'react-icons/lu';
import { cn } from '../../lib/cn';
import { CITY_IDS, type CityId } from '../../lib/cities';

interface CityFieldProps {
  label: string;
  placeholder: string;
  value: CityId | '';
  onChange: (value: CityId | '') => void;
  /** The city picked in the opposite field cannot be chosen again. */
  exclude?: CityId | '';
  invalid?: boolean;
  className?: string;
}

/** Lower-cases and strips diacritics so "sumqayit", "Sumqayıt" and "SUMQAYIT" all match. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/ə/g, 'e')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Combobox (ARIA 1.2 list autocomplete) for picking one of the served cities. */
export default function CityField({ label, placeholder, value, onChange, exclude, invalid, className }: CityFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const listId = `${id}-list`;
  // `null` means "not editing": the field shows the selected city's name.
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const options = useMemo(() => {
    const needle = fold(query ?? '');
    return CITY_IDS.filter(
      (city) => city !== exclude && (needle === '' || fold(t(`cities.${city}`)).includes(needle) || city.includes(needle)),
    );
  }, [query, exclude, t]);

  const activeIndex = Math.min(highlight, options.length - 1);
  const activeCity = options[activeIndex];
  const text = query ?? (value ? t(`cities.${value}`) : '');

  const choose = (city: CityId) => {
    onChange(city);
    setQuery(null);
    setOpen(false);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setHighlight(0);
    setOpen(true);
  };

  // Leaving the field: accept an exact (or the only) match, otherwise fall back to the previous value.
  const handleBlur = () => {
    if (query !== null) {
      const typed = fold(query.trim());
      if (typed === '') onChange('');
      else {
        const exact = options.find((city) => fold(t(`cities.${city}`)) === typed);
        if (exact) onChange(exact);
        else if (options.length === 1) onChange(options[0]);
      }
    }
    setQuery(null);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) setOpen(true);
        else setHighlight(Math.min(activeIndex + 1, options.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setHighlight(Math.max(activeIndex - 1, 0));
        break;
      case 'Enter':
        if (open && activeCity) {
          event.preventDefault();
          choose(activeCity);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          setQuery(null);
        }
        break;
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-2xl px-4 py-2.5 transition-colors focus-within:bg-neutral-50 focus-within:ring-2 focus-within:ring-brand-600/40 hover:bg-neutral-50',
        invalid && 'ring-2 ring-red-400/70',
        className,
      )}
    >
      <label htmlFor={id} className="block text-xs font-semibold text-neutral-500">
        {label}
      </label>
      <div className="mt-0.5 flex items-center gap-2">
        <LuMapPin className="size-5 shrink-0 text-brand-600" aria-hidden />
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid ? true : undefined}
          aria-activedescendant={open && activeCity ? `${id}-${activeCity}` : undefined}
          placeholder={placeholder}
          value={text}
          onChange={handleChange}
          onFocus={(event) => {
            event.currentTarget.select();
            setOpen(true);
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full min-w-0 bg-transparent text-base font-semibold text-neutral-900 outline-none placeholder:font-medium placeholder:text-neutral-500"
        />
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          // Keep focus in the input while an option is being clicked.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-lift"
        >
          {options.length === 0 ? (
            <li className="px-3 py-3 text-sm text-neutral-500">{t('search.noCity')}</li>
          ) : (
            options.map((city, index) => (
              <li
                key={city}
                id={`${id}-${city}`}
                role="option"
                aria-selected={city === value}
                onClick={() => choose(city)}
                onMouseMove={() => setHighlight(index)}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800',
                  index === activeIndex && 'bg-brand-50 text-brand-800',
                  city === value && 'font-semibold',
                )}
              >
                <LuMapPin className="size-4 shrink-0 text-neutral-400" aria-hidden />
                {t(`cities.${city}`)}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
