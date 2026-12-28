import type { IconType } from 'react-icons';
import { LuCoffee, LuPlug, LuTv, LuWifi } from 'react-icons/lu';
import type { Amenity } from '../../lib/trips';

export const AMENITY_ICONS: Record<Amenity, IconType> = {
  wifi: LuWifi,
  charging: LuPlug,
  snacks: LuCoffee,
  tv: LuTv,
};
