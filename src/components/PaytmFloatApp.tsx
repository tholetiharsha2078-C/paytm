'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, CheckCircle2, Layers, Landmark, X } from 'lucide-react';
import { MERCHANT_LIST, MERCHANTS } from '@/data/merchants';
import {
  buildInitialLedger,
  buildShadowPortfolioProjection,
  computeDailySweep,
  computePanicShieldImpact,
  formatINR,
  getSoundboxCopy,
  simulate30DayCashflow,
  type LedgerEntry,
  type MerchantId,
  type StrategyMode,
} from '@/lib/floatEngine';
import { useSoundbox } from '@/hooks/useSoundbox';
import { HeaderControls } from '@/components/HeaderControls';
import { CashflowPredictorTab } from '@/components/CashflowPredictorTab';
import { WealthLadderTab } from '@/components/WealthLadderTab';
import { LiquidityImpactTab } from '@/components/LiquidityImpactTab';

type TabKey = 'cashflow' | 'ladder' | 'liquidity';

interface ToastState {
  id: number;
  title: string;
  description: string;
}

export function PaytmFloatApp() {
  const [activeTab, setActiveTab] = useState<TabKey>('cashflow');
  const [merchantId, setMerchantId] = useState<MerchantId>('ramesh');
  const [strategy, setStrategy] = useState<StrategyMode>('ai_dynamic');
  const [sweepRatePct, setSweepRatePct] = useState<number>(2.5);
  const [dailyCap, setDailyCap] = useState<number>(900);

  // Per-session interactive adjustments on top of 30-day simulated base
  const [extraSweptMap, setExtraSweptMap] = useState<Record<MerchantId, number>>({
    ramesh: 0,
    lakshmi: 0,
    stylecraft: 0,
  });
  const [withdrawnMap, setWithdrawnMap] = useState<Record<MerchantId, number>>({
    ramesh: 0,
    lakshmi: 0,
    stylecraft: 0,
  });
  const [customLedgerMap, setCustomLedgerMap] = useState<Record<MerchantId, LedgerEntry[]>>({
    ramesh: [],
    lakshmi: [],
    stylecraft: [],
  });

  // Tab 2 states
  const [stage2Enabled, setStage2Enabled] = useState<boolean>(true);
  const [panicDipTriggered, setPanicDipTriggered] = useState<boolean>(false);

  // In-page Toast notification (never alert())
  const [toast, setToast] = useState<ToastState | null>(null);

  const soundbox = useSoundbox('hinglish');
  const activeMerchant = MERCHANTS[merchantId];

  const sim = useMemo(
    () => simulate30DayCashflow(activeMerchant, strategy, sweepRatePct, dailyCap),
    [activeMerchant, strategy, sweepRatePct, dailyCap]
  );

  const extraSwept = extraSweptMap[merchantId];
  const withdrawnTotal = withdrawnMap[merchantId];

  const swept30DaySurplus = sim.totalAiSwept30d + extraSwept;
  const totalFloatBalance = Math.max(
    0,
    activeMerchant.priorMonthsFloatSeed + swept30DaySurplus - withdrawnTotal
  );

  const baseLedger = useMemo(
    () => buildInitialLedger(activeMerchant, sim.series),
    [activeMerchant, sim.series]
  );

  const combinedLedger = useMemo(
    () => [...customLedgerMap[merchantId], ...baseLedger].slice(0, 8),
    [customLedgerMap, merchantId, baseLedger]
  );

  const projectionSeries = useMemo(
    () =>
      buildShadowPortfolioProjection(
        Math.max(3000, Math.round(swept30DaySurplus)),
        Math.max(5000, activeMerchant.priorMonthsFloatSeed - withdrawnTotal),
        panicDipTriggered,
        stage2Enabled
      ),
    [swept30DaySurplus, activeMerchant.priorMonthsFloatSeed, withdrawnTotal, panicDipTriggered, stage2Enabled]
  );

  const showToast = (title: string, description: string) => {
    const id = Date.now();
    setToast({ id, title, description });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  };

  const handleSelectMerchant = (id: MerchantId) => {
    setMerchantId(id);
    setPanicDipTriggered(false);
    soundbox.stopSpeaking();
  };

  const handleSimulateSurplus = () => {
    const settlement = activeMerchant.surplusSampleAmount;
    const floor = Math.round(activeMerchant.avgDailySettlement * 0.72);
    const { aiSweep } = computeDailySweep(settlement, floor, sweepRatePct, dailyCap);
    const appliedSweep = Math.max(150, aiSweep);
    const nextTotal = totalFloatBalance + appliedSweep;

    setExtraSweptMap((prev) => ({
      ...prev,
      [merchantId]: prev[merchantId] + appliedSweep,
    }));

    const newEntry: LedgerEntry = {
      id: `live-surplus-${Date.now()}`,
      timestampLabel: 'Just now (Live Sim)',
      dayLabel: 'Today (Surplus Day)',
      settlementAmount: settlement,
      sweepAmount: appliedSweep,
      statusTag: 'Safe Base (Liquid + Gold)',
      note: `Dynamic ${sweepRatePct.toFixed(1)}% sweep • Capped at ${formatINR(dailyCap)}`,
    };

    setCustomLedgerMap((prev) => ({
      ...prev,
      [merchantId]: [newEntry, ...prev[merchantId]],
    }));

    const copy = getSoundboxCopy('surplus', soundbox.lang, {
      merchantName: activeMerchant.name,
      settlementAmount: settlement,
      sweepAmount: appliedSweep,
      totalBalance: nextTotal,
    });
    void soundbox.announce(copy, 'Surplus Sweep', soundbox.lang, 'positive');
  };

  const handleSimulateSlowDay = () => {
    const settlement = activeMerchant.slowDaySampleAmount;
    const floor = activeMerchant.slowDayFloor;

    const newEntry: LedgerEntry = {
      id: `live-guard-${Date.now()}`,
      timestampLabel: 'Just now (Live Sim)',
      dayLabel: 'Today (Protected)',
      settlementAmount: settlement,
      sweepAmount: 0,
      statusTag: 'AI Guardrail Active',
      note: `${activeMerchant.slowDayReason.en} — Floor ${formatINR(floor)} intact`,
    };

    setCustomLedgerMap((prev) => ({
      ...prev,
      [merchantId]: [newEntry, ...prev[merchantId]],
    }));

    const copy = getSoundboxCopy('guardrail', soundbox.lang, {
      merchantName: activeMerchant.name,
      sweepAmount: 0,
      floorAmount: floor,
      reason: activeMerchant.slowDayReason[soundbox.lang],
    });
    void soundbox.announce(copy, 'AI Guardrail', soundbox.lang, 'shield');
  };

  const handleTriggerPanicDip = () => {
    setPanicDipTriggered(true);
    const impact = computePanicShieldImpact(totalFloatBalance, stage2Enabled);
    const copy = getSoundboxCopy('panic_shield', soundbox.lang, {
      merchantName: activeMerchant.name,
      safeBaseAmount: impact.safeBaseAmount,
      dipImpactAmount: impact.dipImpactAmount,
    });
    void soundbox.announce(copy, 'Panic Shield', soundbox.lang, 'shield');
  };

  const handlePlayPanicReassurance = () => {
    const impact = computePanicShieldImpact(totalFloatBalance, stage2Enabled);
    const copy = getSoundboxCopy('panic_shield', soundbox.lang, {
      merchantName: activeMerchant.name,
      safeBaseAmount: impact.safeBaseAmount,
      dipImpactAmount: impact.dipImpactAmount,
    });
    void soundbox.announce(copy, 'Panic Shield', soundbox.lang, 'shield');
  };

  const handleWithdrawInstant = (amount: number) => {
    if (amount <= 0 || amount > totalFloatBalance) return;
    const nextTotal = Math.max(0, totalFloatBalance - amount);

    setWithdrawnMap((prev) => ({
      ...prev,
      [merchantId]: prev[merchantId] + amount,
    }));

    const entry: LedgerEntry = {
      id: `live-withdraw-${Date.now()}`,
      timestampLabel: 'Just now (T+0 IMPS)',
      dayLabel: 'Instant Bank Payout',
      settlementAmount: 0,
      sweepAmount: 0,
      withdrawalAmount: amount,
      statusTag: 'Instant T+0 Withdrawal',
      note: `Credited to ${activeMerchant.name} linked bank • 0 exit fee`,
    };

    setCustomLedgerMap((prev) => ({
      ...prev,
      [merchantId]: [entry, ...prev[merchantId]],
    }));

    showToast(
      `Instant T+0 Transfer: ${formatINR(amount)} Sent`,
      `Credited to ${activeMerchant.name} bank account. Updated LAMF credit limit: ${formatINR(
        Math.round(nextTotal * 0.5)
      )}.`
    );

    const copy = getSoundboxCopy('withdrawal', soundbox.lang, {
      merchantName: activeMerchant.name,
      withdrawAmount: amount,
      totalBalance: nextTotal,
    });
    void soundbox.announce(copy, 'Instant T+0', soundbox.lang, 'positive');
  };

  const tabs: { key: TabKey; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    {
      key: 'cashflow',
      label: 'AI Cashflow & Working-Capital Predictor',
      shortLabel: 'AI Cashflow',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      key: 'ladder',
      label: 'Safe-Base-to-Market Ladder & Panic Shield',
      shortLabel: 'Wealth Ladder',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      key: 'liquidity',
      label: 'Instant Liquidity, LAMF & 2026 Impact',
      shortLabel: 'Liquidity & Impact',
      icon: <Landmark className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB]">
      <HeaderControls
        merchants={MERCHANT_LIST}
        activeMerchant={activeMerchant}
        onSelectMerchant={handleSelectMerchant}
        soundboxLang={soundbox.lang}
        onChangeLang={soundbox.setLang}
        isMuted={soundbox.isMuted}
        onToggleMute={soundbox.toggleMute}
        totalFloatBalance={totalFloatBalance}
        swept30DaySurplus={swept30DaySurplus}
        crunchDaysCount={sim.activeCrunchDaysCount}
        staticCrunchDaysCount={sim.staticCrunchDaysCount}
        strategy={strategy}
        stage2Enabled={stage2Enabled}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-5">
        {/* Navigation Tabs */}
        <nav
          aria-label="Paytm Float Modules"
          className="bg-white rounded-2xl border border-[#E2E8F0] p-1.5 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-1.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#002970] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#002970] hover:bg-slate-50'
                }`}
              >
                <span className={isActive ? 'text-[#00BAF2]' : 'text-slate-400'}>{tab.icon}</span>
                <span className="hidden md:inline truncate">{tab.label}</span>
                <span className="md:hidden truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Animated Tab Views */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${merchantId}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {activeTab === 'cashflow' && (
              <CashflowPredictorTab
                merchant={activeMerchant}
                strategy={strategy}
                onChangeStrategy={setStrategy}
                sweepRatePct={sweepRatePct}
                onChangeSweepRate={setSweepRatePct}
                dailyCap={dailyCap}
                onChangeDailyCap={setDailyCap}
                series={sim.series}
                staticCrunchDaysCount={sim.staticCrunchDaysCount}
                ledger={combinedLedger}
                soundboxAnnouncement={soundbox.announcement}
                soundboxLang={soundbox.lang}
                isSpeaking={soundbox.isSpeaking}
                isMuted={soundbox.isMuted}
                onSimulateSurplus={handleSimulateSurplus}
                onSimulateSlowDay={handleSimulateSlowDay}
                onReplayAnnouncement={soundbox.replay}
              />
            )}

            {activeTab === 'ladder' && (
              <WealthLadderTab
                merchant={activeMerchant}
                totalFloatBalance={totalFloatBalance}
                stage2Enabled={stage2Enabled}
                onToggleStage2={() => setStage2Enabled((prev) => !prev)}
                panicDipTriggered={panicDipTriggered}
                onTriggerPanicDip={handleTriggerPanicDip}
                onResetPanicDip={() => setPanicDipTriggered(false)}
                onPlayPanicReassurance={handlePlayPanicReassurance}
                projectionSeries={projectionSeries}
                soundboxLang={soundbox.lang}
              />
            )}

            {activeTab === 'liquidity' && (
              <LiquidityImpactTab
                merchant={activeMerchant}
                totalFloatBalance={totalFloatBalance}
                withdrawnTotal={withdrawnTotal}
                onWithdrawInstant={handleWithdrawInstant}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Subtle Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-slate-200/80">
        <div>
          <strong className="text-[#002970]">Paytm Float</strong> • Paytm Hackathon Bengaluru • Team Madhumaki (Sharmistha Sen, Harsha Tholeti)
        </div>
        <div>
          100% Client-Side Simulation Engine • Merchant figures are Simulated Demo Data; Market &amp; SEBI benchmarks are Verified 2026 Data
        </div>
      </footer>

      {/* In-Page Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-[#002970] text-white border border-[#00BAF2]/40 shadow-xl p-4 flex items-start gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-[#00BAF2] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">{toast.title}</div>
              <p className="text-xs text-blue-100/90 mt-0.5 leading-relaxed">
                {toast.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-blue-200 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
