import type { MerchantId, MerchantProfile, RawSettlementDay } from '@/lib/floatEngine';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function makeDays(
  settlements: number[],
  floors: number[],
  tags: Record<number, string>
): RawSettlementDay[] {
  return settlements.map((upiSettlement, idx) => {
    const dayIndex = idx + 1;
    const weekday = WEEKDAYS[idx % 7];
    return {
      dayIndex,
      dateLabel: `D${dayIndex}`,
      weekday,
      upiSettlement,
      predictedFloor: floors[idx],
      eventTag: tags[dayIndex],
    };
  });
}

// 1. Ramesh Kirana Store (Indore)
// ₹12K–₹27K daily UPI settlements; Thursdays (D4, D11, D18, D25) are supplier payout days.
const rameshSettlements = [
  16800, 18200, 19500, 12400, 21400, 25600, 26800,
  17400, 18900, 20100, 12800, 22300, 26100, 24900,
  16500, 19200, 21800, 12100, 23400, 27000, 25400,
  17900, 18600, 20500, 13200, 22800, 26400, 25800,
  18400, 21900,
];
const rameshFloors = [
  13500, 13800, 14000, 15200, 14200, 14800, 15000,
  13600, 14000, 14200, 15500, 14400, 15000, 14800,
  13500, 14100, 14500, 15600, 14600, 15200, 14900,
  13800, 14000, 14300, 15400, 14500, 15100, 14800,
  14000, 14400,
];
const rameshTags: Record<number, string> = {
  4: 'Thursday Supplier Payout',
  11: 'Thursday Supplier Payout',
  18: 'Thursday Supplier Payout',
  25: 'Thursday Supplier Payout',
  7: 'Sunday Kirana Rush',
  20: 'Month-End Stocking Rush',
};

// 2. Lakshmi Medicals (Coimbatore)
// ₹16K–₹33K daily sales; 1st (D1) & 15th (D15) are pharma distributor bill days (+ D29).
const lakshmiSettlements = [
  16200, 24500, 26100, 25400, 27800, 31200, 28900,
  23400, 25800, 27100, 26400, 28200, 32400, 29100,
  16800, 25200, 27900, 26800, 29500, 33000, 30200,
  24100, 26300, 28400, 27600, 30100, 32600, 29800,
  17400, 28900,
];
const lakshmiFloors = [
  19500, 18000, 18200, 18000, 18600, 19200, 18800,
  17800, 18200, 18500, 18200, 18800, 19500, 18900,
  20200, 18200, 18600, 18400, 19000, 19800, 19200,
  18000, 18400, 18800, 18600, 19400, 19600, 19000,
  19800, 18600,
];
const lakshmiTags: Record<number, string> = {
  1: '1st Pharma Distributor Bill',
  15: '15th Pharma Distributor Bill',
  29: 'Month-End Pharma Credit Clear',
  20: 'Peak Clinic Prescription Day',
};

// 3. StyleCraft Salon (Jaipur)
// Quiet Mon/Tue (₹8K–₹9K), strong Sat/Sun spikes (₹28K–₹32K).
// Mon = D1, D8, D15, D22, D29; Tue = D2, D9, D16, D23, D30; Sat = D6, D13, D20, D27; Sun = D7, D14, D21, D28
const stylecraftSettlements = [
  8400, 9100, 15200, 17400, 20600, 29400, 31800,
  8100, 8800, 14800, 16900, 21200, 28600, 30900,
  8600, 9200, 15800, 18100, 22400, 31200, 32000,
  8300, 8900, 15400, 17600, 21800, 29800, 31400,
  8500, 9000,
];
const stylecraftFloors = [
  11200, 11200, 12500, 13000, 13800, 15200, 15500,
  11000, 11000, 12400, 12900, 14000, 15000, 15400,
  11400, 11400, 12800, 13200, 14200, 15600, 15800,
  11200, 11200, 12600, 13100, 14000, 15300, 15500,
  11200, 11200,
];
const stylecraftTags: Record<number, string> = {
  1: 'Quiet Monday',
  2: 'Quiet Tuesday',
  6: 'Bridal & Weekend Spike',
  7: 'Sunday Grooming Rush',
  8: 'Quiet Monday',
  9: 'Quiet Tuesday',
  15: 'Quiet Monday',
  16: 'Quiet Tuesday',
  20: 'Festive Weekend Spike',
  21: 'Sunday Grooming Rush',
  22: 'Quiet Monday',
  23: 'Quiet Tuesday',
  29: 'Quiet Monday',
  30: 'Quiet Tuesday',
};

export const MERCHANTS: Record<MerchantId, MerchantProfile> = {
  ramesh: {
    id: 'ramesh',
    name: 'Ramesh Kirana Store',
    city: 'Indore',
    category: 'FMCG & Kirana',
    soundboxSerial: 'SB-IND-4082',
    cashflowPattern: '₹12K–₹27K daily UPI • Thursday supplier payouts',
    avgDailySettlement: 20460,
    priorMonthsFloatSeed: 22400,
    surplusSampleAmount: 26400,
    slowDaySampleAmount: 12100,
    slowDayFloor: 15500,
    slowDayReason: {
      en: 'Thursday Kirana Supplier Payout',
      hinglish: 'Guruvar ka Kirana Supplier Payout',
    },
    days: makeDays(rameshSettlements, rameshFloors, rameshTags),
  },
  lakshmi: {
    id: 'lakshmi',
    name: 'Lakshmi Medicals',
    city: 'Coimbatore',
    category: 'Pharmacy & Healthcare',
    soundboxSerial: 'SB-CBE-9127',
    cashflowPattern: '₹16K–₹33K daily UPI • 1st & 15th pharma distributor bills',
    avgDailySettlement: 26630,
    priorMonthsFloatSeed: 28900,
    surplusSampleAmount: 32600,
    slowDaySampleAmount: 16800,
    slowDayFloor: 20200,
    slowDayReason: {
      en: 'Pharma Distributor Invoice Day',
      hinglish: 'Pharma Distributor Bill Payment Day',
    },
    days: makeDays(lakshmiSettlements, lakshmiFloors, lakshmiTags),
  },
  stylecraft: {
    id: 'stylecraft',
    name: 'StyleCraft Salon',
    city: 'Jaipur',
    category: 'Salon & Personal Care',
    soundboxSerial: 'SB-JAI-7734',
    cashflowPattern: 'Quiet Mon/Tue (₹8K–₹9K) • Sat/Sun spikes (₹28K–₹32K)',
    avgDailySettlement: 18590,
    priorMonthsFloatSeed: 19600,
    surplusSampleAmount: 31400,
    slowDaySampleAmount: 8400,
    slowDayFloor: 11200,
    slowDayReason: {
      en: 'Quiet Monday Mid-Week Trough',
      hinglish: 'Manday ka Slow Footfall Din',
    },
    days: makeDays(stylecraftSettlements, stylecraftFloors, stylecraftTags),
  },
};

export const MERCHANT_LIST: MerchantProfile[] = [
  MERCHANTS.ramesh,
  MERCHANTS.lakshmi,
  MERCHANTS.stylecraft,
];

export const VERIFIED_2026_METRICS = [
  {
    id: 'paytm-merchants',
    stat: '1.57 Cr',
    label: 'Paytm Subscription Merchants',
    sublabel: 'Soundbox & EDC merchant base (Q1 FY27)',
    source: 'Paytm Earnings / Q1 FY27',
  },
  {
    id: 'paytm-gmv',
    stat: '₹7.1L Cr',
    label: 'Quarterly Merchant GMV',
    sublabel: 'High-frequency UPI settlement rail',
    source: 'Paytm Q1 FY27',
  },
  {
    id: 'amfi-b30',
    stat: '18.9% / ₹81.01L Cr',
    label: 'B30 Share of India MF AUM',
    sublabel: '28.4% direct retail MF participation',
    source: 'AMFI Jan 2026',
  },
  {
    id: 'sebi-chhoti-sip',
    stat: '₹250/mo',
    label: 'SEBI Chhoti SIP & Micro-KYC',
    sublabel: '₹50,000/yr PAN-exempt Micro-SIP KYC',
    source: 'SEBI 2025-26 Framework',
  },
] as const;

export const PILOT_GO_NOGO_TARGETS = [
  { metric: 'Merchant Opt-In Rate', target: '≥ 12%', detail: 'Of 15,000 Soundbox merchants' },
  { metric: '60-Day Retention', target: '≥ 65%', detail: 'Active weekly sweep continuity' },
  { metric: 'Full Exit / Churn', target: '< 15%', detail: 'Complete withdrawal of Float' },
  { metric: 'Step-2 Graduation', target: '≥ 25%', detail: 'Safe Base → Chhoti SIP spillover' },
] as const;
