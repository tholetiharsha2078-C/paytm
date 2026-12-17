'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { formatINR, LAMF_LTV_RATIO, type MerchantProfile } from '@/lib/floatEngine';
import { PILOT_GO_NOGO_TARGETS, VERIFIED_2026_METRICS } from '@/data/merchants';

interface LiquidityImpactTabProps {
  merchant: MerchantProfile;
  totalFloatBalance: number;
  withdrawnTotal: number;
  onWithdrawInstant: (amount: number) => void;
}

export function LiquidityImpactTab({
  merchant,
  totalFloatBalance,
  withdrawnTotal,
  onWithdrawInstant,
}: LiquidityImpactTabProps) {
  const maxWithdraw = Math.min(5000, Math.max(500, Math.floor(totalFloatBalance / 100) * 100));
  const [withdrawAmount, setWithdrawAmount] = useState(1500);
  const effectiveWithdraw = Math.min(withdrawAmount, totalFloatBalance);
  const canWithdraw = totalFloatBalance >= 500 && effectiveWithdraw >= 500;

  const lamfCreditLimit = Math.round(totalFloatBalance * LAMF_LTV_RATIO);
  const safeBasePledgeable = Math.round(totalFloatBalance * 0.85);

  return (
    <div className="space-y-5">
      {/* Top Row: Instant T+0 Redemption Simulator + LAMF Lending Flywheel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Instant T+0 Redemption Simulator */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00BAF2]/15 text-[#002970] px-2.5 py-0.5 text-[11px] font-bold mb-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#00BAF2]" />
                  SEBI Instant Redemption Rail
                </div>
                <h2 className="text-base font-bold text-[#002970]">
                  Instant T+0 Redemption Simulator
                </h2>
                <p className="text-xs text-slate-500">
                  Withdraw emergency supplier cash straight to {merchant.name}&apos;s bank in seconds
                </p>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <div className="text-[10px] uppercase tracking-wide text-slate-400">
                  Available Float
                </div>
                <div className="text-sm font-bold text-[#002970]">
                  {formatINR(totalFloatBalance)}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="withdraw-slider" className="font-semibold text-slate-700">
                  Select Instant Withdrawal Amount
                </label>
                <span className="text-base font-extrabold text-[#002970] tabular-nums">
                  {formatINR(effectiveWithdraw)}
                </span>
              </div>
              <input
                id="withdraw-slider"
                type="range"
                min={500}
                max={maxWithdraw}
                step={100}
                value={effectiveWithdraw}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                disabled={!canWithdraw}
                className="paytm-slider w-full disabled:opacity-45"
              />
              <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>₹500 min</span>
                <span>{formatINR(maxWithdraw)} instant limit</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] uppercase tracking-wide text-slate-400">
                  Settlement Speed
                </div>
                <div className="mt-0.5 font-bold text-emerald-700">T+0 (IMPS / UPI)</div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] uppercase tracking-wide text-slate-400">
                  Session Redeemed
                </div>
                <div className="mt-0.5 font-bold text-slate-800">{formatINR(withdrawnTotal)}</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canWithdraw}
            onClick={() => onWithdrawInstant(effectiveWithdraw)}
            className="w-full rounded-xl bg-[#002970] hover:bg-[#001F57] disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm py-3 px-4 flex items-center justify-center gap-2 transition shadow-xs cursor-pointer disabled:cursor-not-allowed"
          >
            <Banknote className="w-4 h-4 text-[#00BAF2]" />
            Withdraw to Merchant Bank Instantly
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* LAMF Lending Flywheel Card */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#002970] via-[#002970] to-[#003C9E] text-white rounded-2xl border border-[#002970] p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00BAF2]/20 border border-[#00BAF2]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#7CE3FF]">
                <Landmark className="w-3.5 h-3.5" />
                Paytm Lending Flywheel
              </span>
              <span className="text-[11px] font-semibold text-blue-100/80">50% LTV • Live</span>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">
                Pre-Approved LAMF Working-Capital Line
              </h2>
              <p className="text-xs text-blue-100/80 mt-0.5">
                Loan Against Mutual Funds (LAMF) unlocks working capital without redeeming your compounding units
              </p>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-200/80 font-semibold">
                  Available Credit Limit (50% of Float)
                </div>
                <div className="text-3xl font-extrabold tracking-tight text-[#7CE3FF] tabular-nums mt-0.5">
                  {formatINR(lamfCreditLimit)}
                </div>
              </div>
              <div className="text-left sm:text-right text-xs text-blue-100 space-y-0.5 tabular-nums">
                <div>Pledgeable Safe Base: {formatINR(safeBasePledgeable)}</div>
                <div className="text-emerald-300 font-semibold">0% Breakage Penalty</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
            <div className="rounded-xl bg-white/10 border border-white/10 p-2.5">
              <div className="font-bold text-white">1. Daily Sweep</div>
              <div className="text-blue-100/80 mt-0.5">Builds collateral automatically</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 p-2.5">
              <div className="font-bold text-white">2. Lien-Marked OD</div>
              <div className="text-blue-100/80 mt-0.5">Lower APR than unsecured loans</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 p-2.5">
              <div className="font-bold text-white">3. Repay via UPI</div>
              <div className="text-blue-100/80 mt-0.5">Auto-settles on surplus days</div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified 2026 Market & Pilot Metrics Panel */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-[#002970]">
                2026 Market Opportunity &amp; 60-Day Pilot Framework
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                Verified 2026 Data
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Macro distribution scale &amp; SEBI regulatory tailwinds powering Paytm Float
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002970]">
            <Building2 className="w-4 h-4 text-[#00BAF2]" />
            Indore • Jaipur • Coimbatore
          </div>
        </div>

        {/* 4 Verified 2026 Metric Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {VERIFIED_2026_METRICS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Verified 2026
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#00BAF2]" />
                </div>
                <div className="mt-2.5 text-xl font-extrabold text-[#002970] tabular-nums">
                  {item.stat}
                </div>
                <div className="mt-1 text-xs font-bold text-slate-800">{item.label}</div>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{item.sublabel}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/80 text-[10px] font-medium text-slate-400">
                Source: {item.source}
              </div>
            </div>
          ))}
        </div>

        {/* 60-Day Pilot Go/No-Go Scorecard */}
        <div className="rounded-2xl border border-[#002970]/15 bg-[#F4F7FB] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#002970]" />
              <h4 className="text-sm font-bold text-[#002970]">
                60-Day Pilot Go / No-Go Scorecard (15,000 Soundbox Merchants)
              </h4>
            </div>
            <span className="text-[11px] font-semibold text-slate-600">
              Cities: Indore, Jaipur, Coimbatore
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PILOT_GO_NOGO_TARGETS.map((row) => (
              <div
                key={row.metric}
                className="bg-white rounded-xl border border-[#E2E8F0] p-3 flex flex-col justify-between"
              >
                <div className="text-[11px] font-semibold text-slate-500">{row.metric}</div>
                <div className="mt-1 text-xl font-extrabold text-[#002970] tabular-nums">
                  {row.target}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{row.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
