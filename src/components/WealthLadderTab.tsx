'use client';

import React from 'react';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Volume2,
} from 'lucide-react';
import {
  computePanicShieldImpact,
  formatINR,
  type MerchantProfile,
  type PortfolioProjectionPoint,
  type SoundboxLang,
} from '@/lib/floatEngine';

interface WealthLadderTabProps {
  merchant: MerchantProfile;
  totalFloatBalance: number;
  stage2Enabled: boolean;
  onToggleStage2: () => void;
  panicDipTriggered: boolean;
  onTriggerPanicDip: () => void;
  onResetPanicDip: () => void;
  onPlayPanicReassurance: () => void;
  projectionSeries: PortfolioProjectionPoint[];
  soundboxLang: SoundboxLang;
}

function ProjectionTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: PortfolioProjectionPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  const gainOverIdle = pt.balancedLadder - pt.idleBank;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white/95 backdrop-blur-xs p-3 shadow-lg text-xs space-y-1.5 min-w-[215px]">
      <div className="font-bold text-[#002970] border-b border-slate-100 pb-1">
        Month {pt.monthIndex} Projected Corpus
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-[#002970] font-semibold">Balanced Ladder (~11.5%):</span>
        <span className="font-bold text-[#002970]">{formatINR(pt.balancedLadder)}</span>
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-sky-700 font-medium">Stage 1 Safe Base (~7.2%):</span>
        <span className="font-semibold text-sky-700">{formatINR(pt.safeBase)}</span>
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-slate-500">Idle Current/Bank (~3%):</span>
        <span className="font-semibold text-slate-700">{formatINR(pt.idleBank)}</span>
      </div>
      <div className="pt-1 border-t border-slate-100 flex justify-between text-[11px] font-semibold text-emerald-700 tabular-nums">
        <span>Wealth Advantage vs Bank:</span>
        <span>{formatINR(gainOverIdle, true)}</span>
      </div>
    </div>
  );
}

export function WealthLadderTab({
  merchant,
  totalFloatBalance,
  stage2Enabled,
  onToggleStage2,
  panicDipTriggered,
  onTriggerPanicDip,
  onResetPanicDip,
  onPlayPanicReassurance,
  projectionSeries,
  soundboxLang,
}: WealthLadderTabProps) {
  const mounted = useIsMounted();

  const impact = computePanicShieldImpact(totalFloatBalance, stage2Enabled);
  const finalMonth = projectionSeries[projectionSeries.length - 1];
  const vernacularBannerCopy =
    soundboxLang === 'hinglish'
      ? `Chinta mat kijiye! Aaj market -6% gira, par aapka 85% Safe Base (${formatINR(
          impact.safeBaseAmount
        )}) Liquid & Gold mein bilkul surakshit hai. Sirf aapki chhoti ₹250 Chhoti SIP mein ${formatINR(
          impact.dipImpactAmount
        )} ka halka dip aaya hai.`
      : `Your Safe Base held steady! Even during a -6% equity dip, 85% of your Float (${formatINR(
          impact.safeBaseAmount
        )}) remains untouched in Liquid + Gold ETF. Only ${formatINR(
          impact.dipImpactAmount
        )} on your small Chhoti SIP sleeve fluctuated.`;

  return (
    <div className="space-y-5">
      {/* 3-Stage Graduation Ladder */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#002970]">
              3-Stage Safe-Base-to-Market Graduation Ladder
            </h2>
            <p className="text-xs text-slate-500">
              Builds merchant trust in liquid cash + gold first before gently introducing market compounding
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 self-start sm:self-auto">
            {merchant.name} • Day 34 Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Stage 1 */}
          <div className="rounded-2xl border-2 border-[#00BAF2] bg-[#F4F9FF] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#002970]">
                  Stage 1 • Foundation
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  Active
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-[#002970]">
                Safe Base: Liquid + Gold ETF
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                85% target core allocation (70% Overnight/Liquid MF + 30% Digital Gold ETF) with instant T+0 bank liquidity.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#00BAF2]/25 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-600">Current Safe Base</span>
              <span className="font-bold text-[#002970]">{formatINR(impact.safeBaseAmount)}</span>
            </div>
          </div>

          {/* Stage 2 (Interactive Toggle) */}
          <div
            className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
              stage2Enabled
                ? 'border-[#002970] bg-white shadow-xs ring-1 ring-[#002970]/15'
                : 'border-[#E2E8F0] bg-slate-50/70'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#002970]">
                  Stage 2 • Market Step-In
                </span>
                <button
                  type="button"
                  onClick={onToggleStage2}
                  role="switch"
                  aria-checked={stage2Enabled}
                  aria-label="Toggle SEBI ₹250 Chhoti SIP Stage 2"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition cursor-pointer ${
                    stage2Enabled ? 'bg-[#002970]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      stage2Enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900">
                SEBI ₹250 Chhoti SIP / Yield Spillover
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Routes 15% of surplus &amp; Liquid yield spillover into a Conservative Hybrid Fund via SEBI&apos;s ₹250 Chhoti SIP sachet.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-600">
                {stage2Enabled ? 'Chhoti SIP Sleeve (15%)' : 'Status: Paused'}
              </span>
              <span className="font-bold text-[#002970]">
                {stage2Enabled ? formatINR(impact.marketSleeveAmount) : '₹0'}
              </span>
            </div>
          </div>

          {/* Stage 3 (Unlocks Day 90) */}
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Stage 3 • Long-Term Equity
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 text-slate-700 px-2 py-0.5 text-[10px] font-bold">
                  <Lock className="w-3 h-3" />
                  Unlocks Day 90
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-800">
                Optional Nifty 50 Index Fund
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Unlocks only after 90 days of zero-crunch sweeps &amp; consistent Safe Base retention. Low-cost index wealth builder.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 tabular-nums">
                <span>Graduation Progress</span>
                <span>34 / 90 Days</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-[#00BAF2] rounded-full" style={{ width: '38%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* SEBI AI Compliance Callout */}
        <div className="rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] p-3.5 flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-[#002970] text-white flex items-center justify-center shrink-0 mt-0.5">
            <Scale className="w-4 h-4 text-[#00BAF2]" />
          </div>
          <div className="text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-[#002970]">SEBI RIA Compliance Boundary:</span>{' '}
            Paytm Float&apos;s AI handles <strong>cashflow sizing, working-capital protection, and vernacular financial education</strong>{' '}
            only. Investment execution routes strictly into <strong>pre-vetted AMFI/SEBI-regulated baskets via Paytm Money rails</strong> —
            never unregulated stock tips, F&amp;O nudges, or ad-hoc advisory.
          </div>
        </div>
      </div>

      {/* Bottom Grid: 12-Month Shadow Portfolio Chart + Panic Shield Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 Cols: 12-Month Illustrative Shadow Portfolio Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#002970]">
                  12-Month Illustrative Shadow Portfolio
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  Simulated Demo Data
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Idle Bank (~3%) vs. Stage 1 Safe Base (~7.2%) vs. Balanced Ladder (~11.5%)
              </p>
            </div>
            {finalMonth && (
              <div className="text-left sm:text-right tabular-nums">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  12M Projected Advantage
                </div>
                <div className="text-sm font-bold text-emerald-700 flex items-center sm:justify-end gap-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {formatINR(finalMonth.balancedLadder - finalMonth.idleBank, true)} vs Bank
                </div>
              </div>
            )}
          </div>

          <div className="w-full h-[300px] min-w-0">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={projectionSeries}
                  margin={{ top: 10, right: 10, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="balancedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#002970" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#002970" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="safeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00BAF2" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#00BAF2" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip content={<ProjectionTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="balancedLadder"
                    name="Balanced Ladder (~11.5%)"
                    stroke="#002970"
                    strokeWidth={2.5}
                    fill="url(#balancedGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="safeBase"
                    name="Stage 1 Safe Base (~7.2%)"
                    stroke="#00BAF2"
                    strokeWidth={2}
                    fill="url(#safeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="idleBank"
                    name="Idle Bank (~3%)"
                    stroke="#94A3B8"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-xl bg-slate-50 animate-pulse flex items-center justify-center text-xs text-slate-400">
                Loading wealth projection...
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#002970] inline-block" />
              Balanced Ladder (~11.5%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#00BAF2] inline-block" />
              Safe Base (~7.2%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 border-t-2 border-dashed border-slate-400 inline-block" />
              Idle Bank (~3%)
            </span>
          </div>
        </div>

        {/* Right 5 Cols: Panic Shield Simulator */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                    panicDipTriggered
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-[#002970]/10 text-[#002970]'
                  }`}
                >
                  {panicDipTriggered ? (
                    <ShieldAlert className="w-4 h-4" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#002970]">Panic Shield Simulator</h3>
                  <p className="text-xs text-slate-500">
                    Prevents first-time investor panic-selling during market dips
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onTriggerPanicDip}
                className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <TrendingDown className="w-4 h-4" />
                Simulate -6% Market Dip
              </button>
              <button
                type="button"
                onClick={onResetPanicDip}
                disabled={!panicDipTriggered}
                className="rounded-xl border border-[#E2E8F0] bg-slate-50 hover:bg-slate-100 disabled:opacity-45 text-slate-700 font-semibold text-xs py-2.5 px-3.5 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Breakdown Card */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-600">85% Safe Base (Liquid + Gold):</span>
                <span className="font-bold text-emerald-700">
                  {formatINR(impact.safeBaseAmount)} (Untouched)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Stage 2 Chhoti SIP Sleeve:</span>
                <span className="font-semibold text-slate-800">
                  {formatINR(impact.marketSleeveAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200">
                <span className="text-slate-600">Impact from -6% Dip:</span>
                <span
                  className={`font-bold ${
                    panicDipTriggered && impact.dipImpactAmount > 0
                      ? 'text-rose-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {panicDipTriggered
                    ? impact.dipImpactAmount > 0
                      ? `-${formatINR(impact.dipImpactAmount).replace('₹', '₹')} only`
                      : '₹0 (100% Safe Base)'
                    : '₹0 (Normal Market)'}
                </span>
              </div>
            </div>

            {/* Proactive Vernacular Panic Shield Card */}
            {panicDipTriggered ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    Vernacular Panic Shield Activated
                  </span>
                  <span className="text-[10px] font-semibold bg-amber-200/70 text-amber-950 px-2 py-0.5 rounded-full">
                    {soundboxLang === 'hinglish' ? 'Hinglish' : 'English'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-amber-950">
                  {vernacularBannerCopy}
                </p>
                <button
                  type="button"
                  onClick={onPlayPanicReassurance}
                  className="w-full rounded-lg bg-[#002970] hover:bg-[#001F57] text-white font-semibold text-xs py-2 px-3 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#00BAF2]" />
                  Play Soundbox Reassurance
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-500">
                Click <strong>Simulate -6% Market Dip</strong> above to see how Paytm Float cushions the 85% Safe Base and triggers a vernacular Soundbox reassurance before the merchant thinks of exiting.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
