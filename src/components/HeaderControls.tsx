'use client';

import React from 'react';
import {
  Landmark,
  ShieldCheck,
  TrendingUp,
  Volume2,
  VolumeX,
  Wallet,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  formatINR,
  LAMF_LTV_RATIO,
  type MerchantId,
  type MerchantProfile,
  type SoundboxLang,
  type StrategyMode,
} from '@/lib/floatEngine';

interface HeaderControlsProps {
  merchants: MerchantProfile[];
  activeMerchant: MerchantProfile;
  onSelectMerchant: (id: MerchantId) => void;
  soundboxLang: SoundboxLang;
  onChangeLang: (lang: SoundboxLang) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  totalFloatBalance: number;
  swept30DaySurplus: number;
  crunchDaysCount: number;
  staticCrunchDaysCount: number;
  strategy: StrategyMode;
  stage2Enabled: boolean;
}

export function HeaderControls({
  merchants,
  activeMerchant,
  onSelectMerchant,
  soundboxLang,
  onChangeLang,
  isMuted,
  onToggleMute,
  totalFloatBalance,
  swept30DaySurplus,
  crunchDaysCount,
  staticCrunchDaysCount,
  strategy,
  stage2Enabled,
}: HeaderControlsProps) {
  const safeBaseBalance = stage2Enabled
    ? Math.round(totalFloatBalance * 0.85)
    : totalFloatBalance;
  const liquidShare = Math.round(safeBaseBalance * 0.7);
  const goldShare = safeBaseBalance - liquidShare;
  const chhotiShare = totalFloatBalance - safeBaseBalance;
  const lamfCreditLimit = Math.round(totalFloatBalance * LAMF_LTV_RATIO);

  return (
    <header className="w-full">
      {/* Top Navy Brand Bar */}
      <div className="bg-[#002970] text-white border-b border-[#001F57]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Brand Logo + Subtitle */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                <div className="flex flex-col items-center leading-none">
                  <span className="text-[11px] font-extrabold tracking-tight text-[#002970]">
                    pay<span className="text-[#00BAF2]">tm</span>
                  </span>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#00BAF2] mt-0.5">
                    FLOAT
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                    Paytm Float
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00BAF2]/20 border border-[#00BAF2]/40 px-2 py-0.5 text-[11px] font-semibold text-[#7CE3FF]">
                    <Sparkles className="w-3 h-3" />
                    AI Soundbox Wealth
                  </span>
                </div>
                <p className="text-xs text-blue-100/80 truncate">
                  Paytm for Business • Team Madhumaki
                </p>
              </div>
            </div>

            {/* Mobile Mute Quick Button */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute Soundbox' : 'Mute Soundbox'}
              className="md:hidden inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-medium text-white transition"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-[#00BAF2]" />}
              {isMuted ? 'Muted' : 'Audio'}
            </button>
          </div>

          {/* Right Controls: Soundbox Language + Mute Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-white/10 rounded-lg p-1 border border-white/15">
              <span className="text-[11px] font-medium text-blue-100 px-2 hidden sm:inline">
                Soundbox Voice:
              </span>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  soundboxLang === 'en'
                    ? 'bg-[#00BAF2] text-[#002970] shadow-sm'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hinglish')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  soundboxLang === 'hinglish'
                    ? 'bg-[#00BAF2] text-[#002970] shadow-sm'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-rose-300" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#00BAF2]" />
                  <span>Soundbox On</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Merchant Persona Switcher + Persistent 4-KPI Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-2 space-y-4">
        {/* Persona Switcher Bar */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3 sm:p-4 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 shrink-0">
              <Store className="w-4 h-4 text-[#002970]" />
              <span>Merchant Persona</span>
              <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium normal-case text-slate-600">
                Simulated Demo Data
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto lg:flex-1 lg:max-w-4xl">
              {merchants.map((merchant) => {
                const isActive = merchant.id === activeMerchant.id;
                return (
                  <button
                    key={merchant.id}
                    type="button"
                    onClick={() => onSelectMerchant(merchant.id)}
                    className={`text-left rounded-xl px-3.5 py-2.5 border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#002970] border-[#002970] text-white shadow-sm'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-slate-800 hover:border-[#00BAF2]/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">{merchant.name}</span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                          isActive
                            ? 'bg-[#00BAF2]/25 text-[#7CE3FF]'
                            : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        {merchant.city}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 truncate ${
                        isActive ? 'text-blue-100/85' : 'text-slate-500'
                      }`}
                    >
                      {merchant.cashflowPattern}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Persistent 4-KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* KPI 1: Total Float Balance */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Float Balance (Liquid + Gold)
              </span>
              <span className="h-8 w-8 rounded-lg bg-[#00BAF2]/10 text-[#002970] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-[#002970] tabular-nums">
              {formatINR(totalFloatBalance)}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 tabular-nums">
              <span>Liquid {formatINR(liquidShare)}</span>
              <span className="text-slate-300">•</span>
              <span>Gold {formatINR(goldShare)}</span>
              {stage2Enabled && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-[#002970] font-medium">
                    Chhoti SIP {formatINR(chhotiShare)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* KPI 2: 30-Day Swept Surplus */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                30-Day Swept Surplus
              </span>
              <span className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatINR(swept30DaySurplus)}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-600">
              Auto-swept from {activeMerchant.city} UPI settlements
            </p>
          </div>

          {/* KPI 3: Working-Capital Crunches */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Working-Capital Crunches
              </span>
              <span
                className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                  crunchDaysCount === 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  crunchDaysCount === 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {crunchDaysCount} {crunchDaysCount === 1 ? 'Day' : 'Days'}
              </span>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {strategy === 'ai_dynamic'
                  ? `vs ${staticCrunchDaysCount} Days on Static SIP`
                  : '(Static ₹500/day mode)'}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-600">
              {crunchDaysCount === 0
                ? 'AI Guardrail preserved 100% of bill floors'
                : 'Static sweep breached operating buffer'}
            </p>
          </div>

          {/* KPI 4: LAMF Credit Unlocked */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                LAMF Credit Unlocked (50% LTV)
              </span>
              <span className="h-8 w-8 rounded-lg bg-[#002970]/10 text-[#002970] flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-[#002970] tabular-nums">
              {formatINR(lamfCreditLimit)}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-600">
              Instant OD against Float units • Zero liquidation
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
