export type MerchantId = 'ramesh' | 'lakshmi' | 'stylecraft';
export type StrategyMode = 'ai_dynamic' | 'static_sip';
export type SoundboxLang = 'en' | 'hinglish';

export interface RawSettlementDay {
  dayIndex: number; // 1..30
  dateLabel: string; // e.g., "Day 1"
  weekday: string; // Mon..Sun
  upiSettlement: number;
  predictedFloor: number;
  eventTag?: string; // e.g., "Supplier Payout", "Distributor Bill", "Weekend Spike"
}

export interface MerchantProfile {
  id: MerchantId;
  name: string;
  city: string;
  category: string;
  soundboxSerial: string;
  cashflowPattern: string;
  avgDailySettlement: number;
  priorMonthsFloatSeed: number; // Accrued Float from prior ~60 days so 90-day ladder & LAMF feel realistic
  surplusSampleAmount: number;
  slowDaySampleAmount: number;
  slowDayFloor: number;
  slowDayReason: {
    en: string;
    hinglish: string;
  };
  days: RawSettlementDay[];
}

export interface SimulatedDayPoint {
  dayIndex: number;
  dateLabel: string;
  weekday: string;
  upiSettlement: number;
  predictedFloor: number;
  surplusMargin: number;
  aiSweep: number;
  staticSweep: number;
  displayedSweep: number;
  isGuardrailTriggered: boolean;
  isCrunchDay: boolean; // True when active strategy breaches predicted floor
  staticWouldCrunch: boolean;
  eventTag?: string;
}

export interface LedgerEntry {
  id: string;
  timestampLabel: string;
  dayLabel: string;
  settlementAmount: number;
  sweepAmount: number; // Negative or 0 for withdrawals shown separately
  withdrawalAmount?: number;
  statusTag: 'Safe Base (Liquid + Gold)' | 'AI Guardrail Active' | 'Instant T+0 Withdrawal';
  note: string;
}

export interface PortfolioProjectionPoint {
  month: string;
  monthIndex: number;
  idleBank: number;
  safeBase: number;
  balancedLadder: number;
}

export const STATIC_SIP_AMOUNT = 500;
export const LAMF_LTV_RATIO = 0.5;
export const SAFE_BASE_SHARE = 0.85;
export const CHHOTI_SIP_SHARE = 0.15;

/**
 * Formats an integer/number as Indian Rupee currency with en-IN grouping.
 */
export function formatINR(amount: number, showSign = false): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded).toLocaleString('en-IN');
  if (rounded < 0) return `-₹${absFormatted}`;
  if (showSign && rounded > 0) return `+₹${absFormatted}`;
  return `₹${absFormatted}`;
}

/**
 * Pure calculation for a single day's AI Dynamic Float sweep vs Static SIP.
 */
export function computeDailySweep(
  upiSettlement: number,
  predictedFloor: number,
  sweepRatePct: number,
  dailyCap: number
): {
  surplusMargin: number;
  aiSweep: number;
  staticSweep: number;
  isGuardrailTriggered: boolean;
  staticWouldCrunch: boolean;
} {
  const surplusMargin = upiSettlement - predictedFloor;
  const isGuardrailTriggered = surplusMargin <= 0;

  let aiSweep = 0;
  if (!isGuardrailTriggered) {
    // Sweep % is applied on safe surplus above working-capital floor,
    // scaled so typical surplus days sweep ₹180-₹1,100 cleanly within merchant cap.
    const rawSweep = Math.round((surplusMargin * (sweepRatePct / 100) * 3.2) / 10) * 10;
    const bounded = Math.max(50, Math.min(dailyCap, rawSweep));
    // Never breach the predicted working-capital floor
    aiSweep = Math.min(bounded, Math.floor(surplusMargin / 10) * 10);
  }

  const staticWouldCrunch = upiSettlement - STATIC_SIP_AMOUNT < predictedFloor;

  return {
    surplusMargin,
    aiSweep,
    staticSweep: STATIC_SIP_AMOUNT,
    isGuardrailTriggered,
    staticWouldCrunch,
  };
}

/**
 * Runs the 30-day deterministic simulation for a merchant given strategy and slider params.
 */
export function simulate30DayCashflow(
  merchant: MerchantProfile,
  strategy: StrategyMode,
  sweepRatePct: number,
  dailyCap: number
): {
  series: SimulatedDayPoint[];
  totalAiSwept30d: number;
  totalStaticSwept30d: number;
  guardrailDaysCount: number;
  staticCrunchDaysCount: number;
  activeCrunchDaysCount: number;
} {
  let totalAiSwept30d = 0;
  let totalStaticSwept30d = 0;
  let guardrailDaysCount = 0;
  let staticCrunchDaysCount = 0;
  let activeCrunchDaysCount = 0;

  const series: SimulatedDayPoint[] = merchant.days.map((day) => {
    const calc = computeDailySweep(
      day.upiSettlement,
      day.predictedFloor,
      sweepRatePct,
      dailyCap
    );

    totalAiSwept30d += calc.aiSweep;
    totalStaticSwept30d += calc.staticSweep;

    if (calc.isGuardrailTriggered) guardrailDaysCount += 1;
    if (calc.staticWouldCrunch) staticCrunchDaysCount += 1;

    const displayedSweep = strategy === 'ai_dynamic' ? calc.aiSweep : calc.staticSweep;
    const isCrunchDay = strategy === 'static_sip' ? calc.staticWouldCrunch : false;
    if (isCrunchDay) activeCrunchDaysCount += 1;

    return {
      dayIndex: day.dayIndex,
      dateLabel: day.dateLabel,
      weekday: day.weekday,
      upiSettlement: day.upiSettlement,
      predictedFloor: day.predictedFloor,
      surplusMargin: calc.surplusMargin,
      aiSweep: calc.aiSweep,
      staticSweep: calc.staticSweep,
      displayedSweep,
      isGuardrailTriggered: calc.isGuardrailTriggered,
      isCrunchDay,
      staticWouldCrunch: calc.staticWouldCrunch,
      eventTag: day.eventTag,
    };
  });

  return {
    series,
    totalAiSwept30d,
    totalStaticSwept30d,
    guardrailDaysCount,
    staticCrunchDaysCount,
    activeCrunchDaysCount,
  };
}

/**
 * Generates initial ledger entries from the last 6 days of the 30-day simulated series.
 */
export function buildInitialLedger(
  merchant: MerchantProfile,
  series: SimulatedDayPoint[]
): LedgerEntry[] {
  const recent = [...series].slice(-6).reverse();
  return recent.map((pt, idx) => {
    const isProtected = pt.aiSweep === 0;
    return {
      id: `${merchant.id}-init-${pt.dayIndex}`,
      timestampLabel: idx === 0 ? 'Today, 9:05 PM' : `${idx}d ago, 9:05 PM`,
      dayLabel: `${pt.dateLabel} (${pt.weekday})`,
      settlementAmount: pt.upiSettlement,
      sweepAmount: pt.aiSweep,
      statusTag: isProtected ? 'AI Guardrail Active' : 'Safe Base (Liquid + Gold)',
      note: isProtected
        ? `${pt.eventTag ?? 'Tight Cashflow'} — Floor ${formatINR(pt.predictedFloor)} protected`
        : `Swept to 70% Liquid + 30% Gold ETF`,
    };
  });
}

/**
 * Generates 12-month illustrative shadow portfolio curves comparing:
 * - Idle Bank (~3.0% p.a.)
 * - Stage 1 Safe Base (~7.2% p.a.)
 * - Balanced Ladder (~11.5% p.a., subject to -6% market dip shock when Panic Shield is triggered)
 */
export function buildShadowPortfolioProjection(
  monthlyContribution: number,
  startingFloat: number,
  panicDipTriggered: boolean,
  stage2Enabled: boolean
): PortfolioProjectionPoint[] {
  const months = [
    'M1', 'M2', 'M3', 'M4', 'M5', 'M6',
    'M7', 'M8', 'M9', 'M10', 'M11', 'M12',
  ];

  const rIdle = 0.03 / 12;
  const rSafe = 0.072 / 12;
  const rBalanced = (stage2Enabled ? 0.115 : 0.098) / 12;

  let idleBank = startingFloat;
  let safeBase = startingFloat;
  let balancedLadder = startingFloat;

  return months.map((month, idx) => {
    idleBank = idleBank * (1 + rIdle) + monthlyContribution;
    safeBase = safeBase * (1 + rSafe) + monthlyContribution;
    balancedLadder = balancedLadder * (1 + rBalanced) + monthlyContribution;

    // If -6% market dip simulator is active, apply shock at M10-M12 ONLY to the 15% equity/hybrid sleeve
    // (85% Safe Base remains untouched, demonstrating resilience).
    let adjustedBalanced = balancedLadder;
    if (panicDipTriggered && idx >= 9) {
      const safeSleeve = balancedLadder * SAFE_BASE_SHARE;
      const marketSleeve = balancedLadder * CHHOTI_SIP_SHARE;
      const dipFactor = idx === 9 ? 0.94 : idx === 10 ? 0.955 : 0.975;
      adjustedBalanced = safeSleeve + marketSleeve * dipFactor;
    }

    return {
      month,
      monthIndex: idx + 1,
      idleBank: Math.round(idleBank),
      safeBase: Math.round(safeBase),
      balancedLadder: Math.round(adjustedBalanced),
    };
  });
}

/**
 * Computes exact Panic Shield breakdown for the live Float balance during a -6% market dip.
 */
export function computePanicShieldImpact(
  totalFloatBalance: number,
  stage2Enabled: boolean
): {
  safeBaseAmount: number;
  marketSleeveAmount: number;
  dipImpactAmount: number;
  netFloatAfterDip: number;
} {
  if (!stage2Enabled) {
    // 100% in Safe Base (Liquid + Gold ETF): practically 0 equity drawdown
    return {
      safeBaseAmount: totalFloatBalance,
      marketSleeveAmount: 0,
      dipImpactAmount: 0,
      netFloatAfterDip: totalFloatBalance,
    };
  }

  const safeBaseAmount = Math.round(totalFloatBalance * SAFE_BASE_SHARE);
  const marketSleeveAmount = totalFloatBalance - safeBaseAmount;
  const dipImpactAmount = Math.round(marketSleeveAmount * 0.06);
  const netFloatAfterDip = totalFloatBalance - dipImpactAmount;

  return {
    safeBaseAmount,
    marketSleeveAmount,
    dipImpactAmount,
    netFloatAfterDip,
  };
}

/**
 * Builds English / Hinglish Soundbox announcement copy for each trigger event.
 */
export function getSoundboxCopy(
  eventType: 'surplus' | 'guardrail' | 'panic_shield' | 'withdrawal',
  lang: SoundboxLang,
  params: {
    merchantName: string;
    sweepAmount?: number;
    settlementAmount?: number;
    floorAmount?: number;
    reason?: string;
    totalBalance?: number;
    dipImpactAmount?: number;
    safeBaseAmount?: number;
    withdrawAmount?: number;
  }
): string {
  const amt = (n = 0) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  if (eventType === 'surplus') {
    if (lang === 'hinglish') {
      return `Paytm par ${amt(params.settlementAmount)} UPI settlement hua. Aaj surplus achha tha, isliye ${amt(params.sweepAmount)} Safe Base Liquid aur Gold mein jama ho gaya. Total Float balance ab ${amt(params.totalBalance)} hai.`;
    }
    return `Today's UPI settlement was ${amt(params.settlementAmount)}. Because cashflow exceeded your safety floor, ${amt(params.sweepAmount)} was swept into Safe Base Liquid and Gold. Total Float balance is now ${amt(params.totalBalance)}.`;
  }

  if (eventType === 'guardrail') {
    if (lang === 'hinglish') {
      return `Suraksha Alert: Aaj ${params.reason ?? 'supplier payout day'} hai. Aaj ${amt(params.sweepAmount)} kata nahi, zero rupaye sweep hue — aapka ${amt(params.floorAmount)} working capital poori tarah surakshit hai.`;
    }
    return `Working-Capital Guardrail active: Today is ${params.reason ?? 'a tight payout day'}. Zero rupees swept today so your ${amt(params.floorAmount)} operating buffer stays 100% protected.`;
  }

  if (eventType === 'panic_shield') {
    if (lang === 'hinglish') {
      return `Chinta mat kijiye! Aaj market 6% neeche gaya, par aapka 85% Safe Base yani ${amt(params.safeBaseAmount)} bilkul surakshit hai. Sirf Chhoti SIP mein ${amt(params.dipImpactAmount)} ka chhota asar hua — long term mein yeh recover hota hai.`;
    }
    return `Stay calm! Even with a 6% market dip today, 85% of your wealth (${amt(params.safeBaseAmount)}) is untouched in Safe Base Liquid and Gold. Only ${amt(params.dipImpactAmount)} in your small Chhoti SIP saw a temporary dip.`;
  }

  // withdrawal
  if (lang === 'hinglish') {
    return `Instant T+0 transfer safal! ${amt(params.withdrawAmount)} aapke merchant bank account mein bhej diya gaya hai. Bacha hua Float balance ${amt(params.totalBalance)} hai.`;
  }
  return `Instant T+0 redemption complete! ${amt(params.withdrawAmount)} has been transferred to your linked merchant bank account. Remaining Float balance is ${amt(params.totalBalance)}.`;
}
