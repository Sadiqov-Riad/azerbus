import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '../../hooks/useFormat';
import { BUS_MARK } from '../../lib/busMark';
import { CITY_IDS, type CityId } from '../../lib/cities';
import { cn } from '../../lib/cn';
import { cityPoint, MAP_HEIGHT, MAP_WIDTH, ROADS_PATH, routeLine, type Point } from '../../lib/map';
import { COUNTRY_PATH, LAND_PATH } from '../../lib/mapOutline';
import { routeSummary } from '../../lib/trips';

type LabelSide = 'left' | 'right' | 'above' | 'aboveLeft' | 'aboveRight' | 'aboveInland';

/** Chosen by hand so that no label covers a neighbouring city or a road. */
const LABEL_SIDE: Record<CityId, LabelSide> = {
  baku: 'right',
  sumqayit: 'aboveRight',
  ganja: 'left',
  quba: 'left',
  mingachevir: 'aboveLeft',
  sheki: 'left',
  lankaran: 'right',
  shamakhi: 'aboveInland',
  gabala: 'above',
  shirvan: 'left',
};

const SIDE_CLASS: Record<LabelSide, string> = {
  left: 'right-3 -translate-y-1/2',
  right: 'left-3 -translate-y-1/2',
  above: 'bottom-2 -translate-x-1/2',
  aboveLeft: 'right-1 bottom-2',
  aboveRight: 'bottom-0.5 left-2',
  // Moves away from Sumqayit when the map is small.
  aboveInland: 'bottom-0.5 left-2 max-sm:bottom-2 max-sm:left-0 max-sm:-translate-x-[40%]',
};

/** HTML on top of the drawing is positioned in percent, so it follows the map at any size. */
const at = ({ x, y }: Point) => ({ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` });

interface RouteMapProps {
  from: CityId | '';
  to?: CityId | '';
  /** Makes the cities selectable. Without it the map is a plain illustration. */
  onSelect?: (city: CityId) => void;
  className?: string;
}

/**
 * Map of the roads the buses use, with the way between the two chosen cities on top.
 *
 * Only the shapes are SVG. The cities are native radio buttons laid over the drawing, which gives
 * arrow-key navigation, a single tab stop and screen-reader support without extra code, and keeps
 * the labels readable when the map shrinks. The land is drawn far past the map's own box: put the map
 * into a container with `overflow-clip` and it bleeds to its edges.
 */
export default function RouteMap({ from, to = '', onSelect, className }: RouteMapProps) {
  const { t } = useTranslation();
  const { city: cityName, duration } = useFormat();
  const groupName = useId();
  const routeKey = `${from}-${to}`;
  const [firstRoute] = useState(routeKey);
  const selected = from && to && from !== to ? { line: routeLine(from, to), minutes: routeSummary(from, to).durationMin } : null;

  const drawing = (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      aria-hidden
    >
      <path d={LAND_PATH} className="fill-land" />
      <path d={COUNTRY_PATH} className="fill-country stroke-ink-300" strokeWidth={1.2} strokeLinejoin="round" />
      <path
        d={ROADS_PATH}
        className="fill-none stroke-ink-300 [stroke-width:2.2] max-sm:[stroke-width:3.5]"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {selected && (
        // The key restarts the animation, so every newly chosen route draws itself from the start. The
        // route the page opens with is simply there, also in the HTML made at build time.
        <path
          key={routeKey}
          d={selected.line.path}
          pathLength={1}
          strokeDasharray={1}
          strokeLinejoin="round"
          className={cn(
            'fill-none stroke-route [stroke-width:5] max-sm:[stroke-width:9]',
            routeKey !== firstRoute && 'animate-draw',
          )}
        />
      )}
      {selected && (
        // A bus drives along the chosen route once; a longer trip takes it longer.
        <g
          key={`bus ${routeKey}`}
          className="animate-drive"
          style={{
            offsetPath: `path('${selected.line.path}')`,
            offsetRotate: '0deg',
            animationDuration: `${Math.min(1.6 + selected.minutes / 120, 4.5)}s`,
          }}
        >
          <circle r="17" className="fill-brand-600 stroke-country" strokeWidth="3" />
          <path d={BUS_MARK} fillRule="evenodd" transform="translate(-10.5 -10.5) scale(0.328)" className="fill-white" />
        </g>
      )}
    </svg>
  );

  const renderCity = (city: CityId) => {
    const isOrigin = city === from;
    const isTarget = city === to && !isOrigin;
    const dot = (
      <span
        aria-hidden
        className={cn(
          'absolute size-3 -translate-1/2 rounded-full border-[3px] border-ink-900 bg-country peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink-900 sm:size-3.5',
          isTarget && 'border-route',
          isOrigin && 'size-3.5 border-country bg-brand-600 sm:size-4.5',
        )}
      />
    );
    const name = (
      <span
        className={cn(
          'absolute text-[13px] leading-none font-bold whitespace-nowrap text-ink-900 sm:text-base',
          '[text-shadow:0_0_2px_var(--color-country),0_0_3px_var(--color-country),0_0_4px_var(--color-country)]',
          isOrigin && 'text-base font-extrabold sm:text-xl',
          isTarget && 'text-accent',
          SIDE_CLASS[LABEL_SIDE[city]],
        )}
      >
        {cityName(city)}
      </span>
    );

    if (!onSelect || isOrigin) {
      return (
        <span key={city} className="absolute" style={at(cityPoint(city))}>
          {dot}
          {name}
        </span>
      );
    }

    return (
      <label key={city} className="absolute cursor-pointer hover:z-10 hover:underline" style={at(cityPoint(city))}>
        <input
          type="radio"
          name={groupName}
          value={city}
          checked={city === to}
          onChange={() => onSelect(city)}
          className="peer sr-only"
        />
        {/* Widens the target around the small dot. */}
        <span className="absolute size-9 -translate-1/2 rounded-full" aria-hidden />
        {dot}
        {name}
      </label>
    );
  };

  const overlay = (
    <>
      {CITY_IDS.map(renderCity)}
      {selected?.line.label && (
        <span
          aria-hidden
          className="pointer-events-none absolute -translate-1/2 rounded-sm bg-brand-600 px-2.5 pt-1.5 pb-1 text-sm leading-none font-bold whitespace-nowrap text-white max-sm:hidden"
          style={at(selected.line.label)}
        >
          {duration(selected.minutes)}
        </span>
      )}
    </>
  );

  // The licence of the road data asks for this line next to the map.
  const credit = (
    <a
      href="https://www.openstreetmap.org/copyright"
      target="_blank"
      rel="noreferrer"
      className="absolute bottom-0 left-0 text-xs text-ink-600 hover:underline"
    >
      © OpenStreetMap
    </a>
  );

  const boxClass = cn('relative aspect-[820/630] w-full', className);

  if (!onSelect) {
    return (
      <div className={boxClass}>
        <div role="img" aria-label={t('map.network')} className="absolute inset-0">
          {drawing}
          {overlay}
        </div>
        {credit}
      </div>
    );
  }

  return (
    <div className={boxClass}>
      {drawing}
      <fieldset>
        <legend className="sr-only">{t('map.destination')}</legend>
        {overlay}
      </fieldset>
      {credit}
    </div>
  );
}
