'use client';

import React from 'react';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Bot,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  formatINR,
  type LedgerEntry,
  type MerchantProfile,
  type SimulatedDayPoint,
  type SoundboxLang,
  type StrategyMode,
} from '@/lib/floatEngine';
import type { SoundboxAnnouncement } from '@/hooks/useSoundbox';

interface CashflowPredictorTabProps {
  merchant: MerchantProfile;
  strategy: StrategyMode;
  onChangeStrategy: (mode: StrategyMode) => void;
  sweepRatePct: number;
  onChangeSweepRate: (rate: number) => void;
  dailyCap: number;
  onChangeDailyCap: (cap: number) => void;
  series: SimulatedDayPoint[];
  staticCrunchDaysCount: number;
  ledger: LedgerEntry[];
  soundboxAnnouncement: SoundboxAnnouncement;
  soundboxLang: SoundboxLang;
  isSpeaking: boolean;
  isMuted: boolean;
  onSimulateSurplus: () => void;
  onSimulateSlowDay: () => void;
  onReplayAnnouncement: () => void;
}

function ChartTooltip({
  active,
  payload,
  strategy,
}: {
  active?: boolean;
  payload?: Array<{ payload: SimulatedDayPoint }>;
  strategy: StrategyMode;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white/95 backdrop-blur-xs p-3 shadow-lg text-xs space-y-1.5 min-w-[210px]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-1.5">
        <span className="font-bold text-[#002970]">
          {pt.dateLabel} • {pt.weekday}
        </span>
        {pt.eventTag && (
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
            {pt.eventTag}
          </span>
        )}
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-slate-500">UPI Settlement:</span>
        <span className="font-semibold text-slate-900">{formatINR(pt.upiSettlement)}</span>
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-slate-500">Predicted Floor:</span>
        <span className="font-semibold text-amber-700">{formatINR(pt.predictedFloor)}</span>
      </div>
      <div className="flex justify-between gap-4 tabular-nums pt-1 border-t border-slate-100">
        <span className="text-slate-500">
          {strategy === 'ai_dynamic' ? 'AI Dynamic Sweep:' : 'Static ₹500 SIP:'}
        </span>
        <span
          className={`font-bold ${
            pt.isCrunchDay
              ? 'text-rose-600'
              : pt.displayedSweep === 0
                ? 'text-emerald-700'
                : 'text-[#002970]'
          }`}
        >
          {formatINR(pt.displayedSweep)}
        </span>
      </div>
      {pt.isCrunchDay && (
        <div className="text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-md px-2 py-1">
          Working-capital crunch! Breaches operating floor.
        </div>
      )}
      {strategy === 'ai_dynamic' && pt.isGuardrailTriggered && (
        <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-md px-2 py-1">
          AI Guardrail Active — ₹0 swept to protect buffer.
        </div>
      )}
    </div>
  );
}

export function CashflowPredictorTab({
  merchant,
  strategy,
  onChangeStrategy,
  sweepRatePct,
  onChangeSweepRate,
  dailyCap,
  onChangeDailyCap,
  series,
  staticCrunchDaysCount,
  ledger,
  soundboxAnnouncement,
  soundboxLang,
  isSpeaking,
  isMuted,
  onSimulateSurplus,
  onSimulateSlowDay,
  onReplayAnnouncement,
}: CashflowPredictorTabProps) {
  const mounted = useIsMounted();

  const waveformHeights = [35, 75, 50, 95, 65, 85, 45, 90, 55, 70, 40, 80];

  return (
    <div className="space-y-5">
      {/* Controls + Strategy Row */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          {/* Strategy Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#002970]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sweep Strategy Mode
              </span>
            </div>
            <div className="inline-flex rounded-xl bg-[#F4F7FB] p-1 border border-[#E2E8F0] w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onChangeStrategy('ai_dynamic')}
                className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  strategy === 'ai_dynamic'
                    ? 'bg-[#002970] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#00BAF2]" />
                AI Dynamic Float
              </button>
              <button
                type="button"
                onClick={() => onChangeStrategy('static_sip')}
                className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  strategy === 'static_sip'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                Static ₹500/day SIP
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 flex-1 lg:max-w-xl">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="sweep-rate-slider" className="font-semibold text-slate-700">
                  Surplus Sweep Rate
                </label>
                <span className="font-bold text-[#002970] bg-[#00BAF2]/15 px-2 py-0.5 rounded-md tabular-nums">
                  {sweepRatePct.toFixed(1)}%
                </span>
              </div>
              <input
                id="sweep-rate-slider"
                type="range"
                min={1}
                max={4}
                step={0.5}
                value={sweepRatePct}
                onChange={(e) => onChangeSweepRate(Number(e.target.value))}
                disabled={strategy === 'static_sip'}
                className="paytm-slider w-full disabled:opacity-45"
              />
              <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                <span>1.0% Conservative</span>
                <span>4.0% Growth</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="daily-cap-slider" className="font-semibold text-slate-700">
                  Merchant Daily Cap
                </label>
                <span className="font-bold text-[#002970] bg-[#00BAF2]/15 px-2 py-0.5 rounded-md tabular-nums">
                  {formatINR(dailyCap)}
                </span>
              </div>
              <input
                id="daily-cap-slider"
                type="range"
                min={250}
                max={1500}
                step={50}
                value={dailyCap}
                onChange={(e) => onChangeDailyCap(Number(e.target.value))}
                disabled={strategy === 'static_sip'}
                className="paytm-slider w-full disabled:opacity-45"
              />
              <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                <span>₹250 min</span>
                <span>₹1,500 max</span>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Callout Banner */}
        <div
          className={`mt-4 rounded-xl px-3.5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border ${
            strategy === 'ai_dynamic'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}
        >
          {strategy === 'ai_dynamic' ? (
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                <strong>AI Guardrail Active:</strong> Automatically pauses sweeps (₹0) whenever{' '}
                {merchant.name}&apos;s settlement dips near predicted payout floors.{' '}
                <span className="font-semibold">0 crunch days</span> across 30 days.
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                <strong>Static SIP Warning:</strong> Blindly debiting ₹500/day causes{' '}
                <strong className="tabular-nums">{staticCrunchDaysCount} working-capital crunch days</strong>{' '}
                (highlighted in rose-red) on supplier/slow days.
              </span>
            </div>
          )}
          <span className="text-[11px] font-semibold uppercase tracking-wide opacity-75 shrink-0">
            30-Day Simulated Demo Data
          </span>
        </div>
      </div>

      {/* Main Grid: Composed Chart + Soundbox Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: 30-Day Cashflow Composed Chart */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#002970]">
                30-Day UPI Cashflow &amp; Dynamic Sweep Engine
              </h2>
              <p className="text-xs text-slate-500">
                {merchant.name} ({merchant.city}) • Daily UPI settlements vs. predicted bill floor
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#CBD5E1] inline-block" />
                UPI Settlement
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 border-t-2 border-dashed border-amber-500 inline-block" />
                WC Floor
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#00BAF2] inline-block" />
                Safe Sweep
              </span>
              {strategy === 'static_sip' && (
                <span className="inline-flex items-center gap-1.5 text-rose-600 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
                  Crunch Breach
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-[320px] sm:h-[350px] min-w-0">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={series}
                  margin={{ top: 10, right: 8, left: -6, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                    domain={[0, 36000]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#0284C7' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${v}`}
                    domain={[0, 2200]}
                  />
                  <Tooltip content={<ChartTooltip strategy={strategy} />} />

                  <Bar
                    yAxisId="left"
                    dataKey="upiSettlement"
                    name="UPI Settlement"
                    fill="#CBD5E1"
                    radius={[4, 4, 0, 0]}
                    barSize={10}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="displayedSweep"
                    name="Daily Sweep"
                    radius={[4, 4, 0, 0]}
                    barSize={8}
                  >
                    {series.map((entry) => (
                      <Cell
                        key={`sweep-${entry.dayIndex}`}
                        fill={entry.isCrunchDay ? '#E11D48' : '#00BAF2'}
                      />
                    ))}
                  </Bar>
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="predictedFloor"
                    name="Predicted WC Floor"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-xl bg-slate-50 animate-pulse flex items-center justify-center text-xs text-slate-400">
                Loading cashflow telemetry...
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Cols: Interactive Paytm Soundbox Card */}
        <div className="lg:col-span-4 bg-gradient-to-b from-[#002970] to-[#001D52] text-white rounded-2xl border border-[#002970] p-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#00BAF2]/20 border border-[#00BAF2]/40 flex items-center justify-center">
                  <Volume2 className="w-4.5 h-4.5 text-[#00BAF2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">Paytm Soundbox AI</h3>
                  <p className="text-[11px] text-blue-200/80 tabular-nums">
                    {merchant.soundboxSerial} • {soundboxLang === 'hinglish' ? 'Hinglish' : 'English'}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  isSpeaking
                    ? 'bg-[#00BAF2] text-[#002970]'
                    : isMuted
                      ? 'bg-white/10 text-rose-200'
                      : 'bg-white/15 text-blue-100'
                }`}
              >
                <Activity className="w-3 h-3" />
                {isSpeaking ? 'Speaking' : isMuted ? 'Muted' : soundboxAnnouncement.tag}
              </span>
            </div>

            {/* Animated Audio Waveform */}
            <div className="rounded-xl bg-[#00163E] border border-white/10 px-4 py-3.5 flex items-center justify-center gap-1.5 h-16">
              {waveformHeights.map((h, idx) => (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-200 ${
                    isSpeaking ? 'bg-[#00BAF2] animate-pulse' : 'bg-white/20'
                  }`}
                  style={{
                    height: isSpeaking ? `${h}%` : '22%',
                    animationDelay: `${idx * 70}ms`,
                  }}
                />
              ))}
            </div>

            {/* Live Transcript Box */}
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 min-h-[104px] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#7CE3FF] font-semibold mb-1.5">
                <span>Live Voice Transcript</span>
                <span>{soundboxAnnouncement.tag}</span>
              </div>
              <p className="text-xs leading-relaxed text-blue-50">
                &ldquo;{soundboxAnnouncement.text}&rdquo;
              </p>
            </div>
          </div>

          {/* 3 Soundbox Action Buttons */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={onSimulateSurplus}
              className="w-full rounded-xl bg-[#00BAF2] hover:bg-[#19C6FA] text-[#002970] font-bold text-xs py-2.5 px-3.5 flex items-center justify-center gap-2 transition shadow-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Simulate Surplus Day (+Sweep)
            </button>

            <button
              type="button"
              onClick={onSimulateSlowDay}
              className="w-full rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs py-2.5 px-3.5 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              Simulate Slow / Supplier Day (₹0)
            </button>

            <button
              type="button"
              onClick={onReplayAnnouncement}
              className="w-full rounded-xl bg-transparent hover:bg-white/10 border border-white/15 text-blue-100 font-medium text-xs py-2 px-3 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {isSpeaking ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              Replay Last Announcement
            </button>
          </div>
        </div>
      </div>

      {/* Recent Settlement Sweeps Ledger */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3.5">
          <div>
            <h3 className="text-base font-bold text-[#002970]">
              Recent Settlement Sweeps Ledger
            </h3>
            <p className="text-xs text-slate-500">
              Live EOD settlement &amp; Soundbox audit trail • Simulated Demo Data
            </p>
          </div>
          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
            Showing latest {ledger.length} events
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {ledger.map((item) => {
            const isGuardrail = item.statusTag === 'AI Guardrail Active';
            const isWithdrawal = item.statusTag === 'Instant T+0 Withdrawal';
            return (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span
                    className={`mt-0.5 sm:mt-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                      isGuardrail
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isWithdrawal
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-[#00BAF2]/12 text-[#002970] border border-[#00BAF2]/30'
                    }`}
                  >
                    {item.statusTag}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {item.dayLabel} •{' '}
                      <span className="text-slate-500 font-normal">{item.timestampLabel}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{item.note}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 tabular-nums">
                  {!isWithdrawal && (
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wide text-slate-400">
                        UPI Settled
                      </div>
                      <div className="text-xs font-semibold text-slate-700">
                        {formatINR(item.settlementAmount)}
                      </div>
                    </div>
                  )}
                  <div className="text-right min-w-[92px]">
                    <div className="text-[10px] uppercase tracking-wide text-slate-400">
                      {isWithdrawal ? 'Bank Payout' : 'Float Sweep'}
                    </div>
                    <div
                      className={`text-sm font-bold ${
                        isWithdrawal
                          ? 'text-amber-700'
                          : item.sweepAmount > 0
                            ? 'text-[#002970]'
                            : 'text-emerald-700'
                      }`}
                    >
                      {isWithdrawal
                        ? formatINR(-(item.withdrawalAmount ?? 0))
                        : item.sweepAmount > 0
                          ? formatINR(item.sweepAmount, true)
                          : '₹0 (Protected)'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
