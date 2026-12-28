import { LuArmchair, LuHeadset, LuQrCode, LuShieldCheck, LuSofa, LuUndo2 } from 'react-icons/lu';

export const SERVICES = [
  { key: 'securePayment', icon: LuShieldCheck },
  { key: 'refundPolicy', icon: LuUndo2 },
  { key: 'support', icon: LuHeadset },
  { key: 'eTickets', icon: LuQrCode },
  { key: 'seatSelection', icon: LuArmchair },
  { key: 'comfort', icon: LuSofa },
] as const;
