# Paytm Float — AI Soundbox Micro-Investing for India’s Merchants

**Paytm Hackathon Bengaluru • Team Madhumaki (Sharmistha Sen, Harsha Tholeti)**  
**Theme:** Investments & Wealth — *Money that grows, for people who have never invested*

Paytm Float is an AI-powered, Soundbox-linked dynamic micro-investing prototype built for **Paytm for Business**. It helps India’s small merchants transition from idle bank balances, low-yield FDs, and physical gold into regulated market wealth—without working-capital anxiety.

---

## Why Paytm Float?

Small merchants face two core barriers to investing:
1. **Cashflow Volatility:** Fixed daily/monthly SIPs cause working-capital crunches on supplier payout days or slow weekdays.
2. **Trust & Market Panic:** First-time investors fear locking up emergency liquidity or panic-sell during minor equity dips.

Paytm Float solves both with a **Working-Capital-First AI Guardrail**, a **3-Stage Safe-Base-to-Market Ladder**, **vernacular Soundbox voice transparency**, and **Instant T+0 + LAMF liquidity**.

---

## AI & Wealth Architecture

```mermaid
flowchart TD
    A["Daily UPI Settlement (Paytm for Business)"] --> B["AI Cashflow & Payout Floor Predictor"]
    B -->|"Settlement <= Working-Capital Floor"| C["AI Guardrail: ₹0 Swept"]
    B -->|"Surplus > Floor"| D["Dynamic Sweep (1%–4%, Capped)"]
    C --> E["Soundbox Voice Alert (English / Hinglish)"]
    D --> F["Stage 1: Safe Base (85% Liquid + Gold ETF)"]
    F -->|"Stage 2 Toggle / Yield Spillover"| G["SEBI ₹250 Chhoti SIP (Conservative Hybrid)"]
    G -->|"Day 90 Milestone"| H["Stage 3: Optional Nifty 50 Index Fund"]
    F --> I["Instant T+0 Bank Redemption"]
    F --> J["LAMF Pre-Approved Credit (50% LTV)"]
    G -->|"Market Dip >= -5%"| K["Vernacular Panic Shield via Soundbox"]
```

---

## SEBI RIA Compliance Approach

Paytm Float enforces a strict regulatory boundary under SEBI Investment Adviser (RIA) norms:
- **What AI Does:** Cashflow forecasting, working-capital floor protection, dynamic surplus sizing, and vernacular behavioral education (including Panic Shield reassurance).
- **What AI Never Does:** No individual stock tips, F&O nudges, or unregulated advisory.
- **Execution Rails:** All allocations route into pre-vetted AMFI/SEBI-regulated Liquid, Gold ETF, Chhoti SIP, and Index baskets via **Paytm Money** rails, leveraging SEBI’s `₹250/mo` Chhoti SIP and `₹50,000/yr` PAN-exempt Micro-SIP KYC framework.

---

## Verified 2026 Market Context & 60-Day Pilot Plan

### Macro & Regulatory Benchmarks (*Verified 2026 Data*)
- **1.57 Cr** Paytm subscription merchants & **₹7.1L Cr** quarterly merchant GMV (Q1 FY27)
- **18.9%** B30 share of India’s **₹81.01L Cr** mutual fund AUM (AMFI Jan 2026) & **28.4%** direct retail MF share
- **₹250/mo** SEBI Chhoti SIP & **₹50,000/yr** PAN-exempt Micro-SIP KYC

### 60-Day Pilot Go / No-Go Scorecard
- **Scope:** 15,000 Soundbox merchants across **Indore, Jaipur, and Coimbatore**
- **Merchant Opt-In:** `≥ 12%`
- **60-Day Retention:** `≥ 65%`
- **Full Exit / Churn:** `< 15%`
- **Step-2 Graduation (Safe Base → Chhoti SIP):** `≥ 25%`

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion
- **Charts & Icons:** Recharts + Lucide React
- **Audio:** Web Audio API (synthesized Paytm Soundbox chime) + Web Speech API (`speechSynthesis`) for English & Hinglish announcements with mute toggle and graceful fallback
- **Architecture:** 100% client-side deterministic simulation engine (`src/lib/floatEngine.ts`)—zero backend or API keys required.

---

## Local Setup & Vercel Deployment

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Verify lint & production build
npm run lint
npm run build
```

For **1-Click Vercel Deploy**, set the Vercel Project Root Directory to `paytm-float` (if deploying from this monorepo) or push the `paytm-float` folder as its own repository—no environment variables are needed.
