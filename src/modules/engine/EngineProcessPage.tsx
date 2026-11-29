import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Cpu,
  Activity,
  Globe,
  Newspaper,
  Brain,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Gauge,
  Layers,
  ExternalLink,
  Sliders,
} from 'lucide-react'
import GlassCard from '../../components/GlassCard'

type StageId = 'data' | 'phase1' | 'phase2' | 'rl' | 'gates'

interface StageDef {
  id: StageId
  step: string
  title: string
  subtitle: string
  accent: string
  icon: React.ReactNode
  checks: string[]
  outputs: string[]
  fileHint: string
}

const STAGES: StageDef[] = [
  {
    id: 'data',
    step: '01',
    title: 'Market Data & Technicals',
    subtitle: 'OHLCV + Indicators + Base DCA (0–100)',
    accent: '#38bdf8',
    icon: <Activity size={18} />,
    checks: [
      'Fetches daily/intraday OHLCV candles across US, SGX (.SI), and Crypto.',
      'Computes RSI(14), MACD, Bollinger %B, ATR, RVOL, EMA 9/21/50, SMA 50/200, and Support/Resistance (S1–S3, R1–R3).',
      'Discount Score (0–40 pts): Drawdown from period high + Bollinger %B oversold/overbought check.',
      'RSI Dip Score (0–35 pts): ≤34 oversold (35 pts), ≤46 dip (28 pts), ≤58 neutral (20 pts), >68 overbought (2 pts).',
      'Structure Score (0–25 pts): Proximity to S1 (+8), near SMA200 (+7), and below your personal Avg Cost (+5).',
    ],
    outputs: ['Base Heuristic DCA Score (0–100)', 'Ideal Dip Price = max(S1, EMA21, SMA50)', 'Deep Value Price = max(S2, SMA200, BB Lower)'],
    fileHint: 'trading-fetch.ts · trading-indicators.ts · trading-analyze.ts',
  },
  {
    id: 'phase1',
    step: '02',
    title: 'Phase 1: Macro Index Regime',
    subtitle: 'Benchmark Trend + VIX + Relative Strength',
    accent: '#a78bfa',
    icon: <Globe size={18} />,
    checks: [
      'US Bucket: Checks SPY vs EMA21/SMA50/SMA200, CBOE ^VIX (Calm <16, Normal 16–22, Elevated 22–30, Panic >30), and ^TNX 10Y yield.',
      'SGX Bucket: Checks ES3.SI / D05.SI (Straits Times Index ETF) trend & RSI.',
      'Crypto Bucket: Checks BTC trend structure & volatility as the macro beta filter for altcoins (ETH, SOL, etc.).',
      'Classifies market into: risk_on, neutral, risk_off_caution, or panic_capitulation (score -1.0 to +1.0).',
      'Computes Relative Strength Alpha: Ticker Return (5d / 20d) minus Benchmark Index Return (5d / 20d).',
      'Regime Flip Alerts: Tracks previous regime in app_settings and sends Push/Slack alerts when a market flips.',
    ],
    outputs: ['MarketRegimeSnapshot (2h TTL cache)', 'Regime Score (-1.0 to +1.0)', 'Alpha 5d & Alpha 20d vs Index'],
    fileHint: 'trading-regime.ts',
  },
  {
    id: 'phase2',
    step: '03',
    title: 'Phase 2: Batch News & Catalysts',
    subtitle: 'Headlines + FinBERT Lexicon + Risk Guardrail',
    accent: '#f59e0b',
    icon: <Newspaper size={18} />,
    checks: [
      'Pulls ticker headlines via Yahoo Finance Search API with Google News Finance RSS fallback (3h DB cache, $0 cost).',
      'Scores headlines (-1.0 to +1.0) with negation handling using a FinBERT-aligned financial lexicon.',
      'Tags catalyst type: earnings, guidance, analyst_rating, regulatory_legal, dividend_buyback, product_ai, macro_fed.',
      'Flags severe_negative_catalyst (e.g. fraud, SEC probe, guidance cut) or binary_earnings_risk.',
      'Applies ±18 pts DCA score adjustment and triggers CANCEL_NEWS_RISK on pending BUY proposals if severe.',
    ],
    outputs: ['News Sentiment Score (-1.0 to +1.0)', 'Event Risk Flag', '±18 pts DCA Adjustment'],
    fileHint: 'trading-news.ts',
  },
  {
    id: 'rl',
    step: '04',
    title: 'RL Contextual Bandit Policy',
    subtitle: '10-Feature State → Q-Edge & Closed-Loop TD',
    accent: '#34d399',
    icon: <Brain size={18} />,
    checks: [
      'Builds 10-dim state vector s_t: drawdown, RSI, BB %B, dist_SMA200, RVOL, ATR%, macro_regime_score, RS_alpha, news_edge, asset_class.',
      'Evaluates expected Q-reward % for entry actions: WAIT_SKIP, STAGE_CONSERVATIVE_DIP, STAGE_STANDARD_DCA, STAGE_HIGH_CONVICTION.',
      'Combines Base Heuristic + RL Q-Edge Delta + News Delta into final DCA Score (clamped 5–99).',
      'Maps final score to tier: ≥75 TOP BUY, ≥58 ACCUMULATE, ≥42 LIMIT AT DIP, <42 OVEREXTENDED WAIT.',
      'Closed-loop TD learning: Updates policy weights θ from 1d/3d/7d forward return minus drawdown & chase penalties.',
    ],
    outputs: ['Final DCA Score (5–99)', 'RL Expected Q-Score %', 'Action Recommendation & Rationale'],
    fileHint: 'trading-rl-policy.ts · trading_rl_episodes',
  },
  {
    id: 'gates',
    step: '05',
    title: 'Bot Gates & Order Staging',
    subtitle: 'SIMULATE / REAL Guardrails & Hourly Review',
    accent: '#f472b6',
    icon: <ShieldCheck size={18} />,
    checks: [
      'Gate 1 — DCA Floor: Must meet minimum DCA score configured for SIMULATE or REAL.',
      'Gate 2 — News & Macro Guardrail: Blocks new BUYs if severe_negative_catalyst is active; scales size 0.75× in Risk-Off/Panic or 1.5× in Risk-On.',
      'Gate 3 — 25% Concentration Cap: Blocks BUY if single-ticker exposure exceeds 25% of allocated budget (when budget ≥ $500).',
      'Gate 4 — Bot Wallet & Isolation: Order cost must fit unreserved_bot_balance; SELLs only touch bot-owned units in that env.',
      'Hourly Exit & Trailing Lock: Full TP (+18%), Macro Risk-Off Lock (+10%), ATR Trailing Lock (+6% & < EMA21 - 0.5×ATR), and Chase Cancel.',
    ],
    outputs: ['Staged Proposal (pending_approval)', 'Scan History Log (pass / fail gates)', 'Moomoo OpenD Execution on Approval'],
    fileHint: 'trading-monitor.ts · trading_order_proposals',
  },
]

type SimPreset = 'bull_calm' | 'pullback_elevated' | 'crash_panic'

export default function EngineProcessPage() {
  const [activeStage, setActiveStage] = useState<StageId>('phase1')

  // Interactive Index -> Price & Action Simulator state
  const [indexTrendPct, setIndexTrendPct] = useState<number>(2.5) // SPY/BTC 20d return %
  const [vixLevel, setVixLevel] = useState<number>(17)
  const [tickerAlphaPct, setTickerAlphaPct] = useState<number>(1.8) // Ticker vs Index alpha
  const [baseDcaScore, setBaseDcaScore] = useState<number>(62)
  const [spotPrice, setSpotPrice] = useState<number>(150)

  const selectedStage = STAGES.find((s) => s.id === activeStage) || STAGES[0]

  const sim = useMemo(() => {
    // Derive macro regime from Index 20d return & VIX
    let regime: 'risk_on' | 'neutral' | 'risk_off_caution' | 'panic_capitulation' = 'neutral'
    let regimeLabel = 'NEUTRAL'
    let regimeColor = '#f59e0b'
    let regimeScore = 0.0

    if (vixLevel >= 30 || indexTrendPct <= -8) {
      regime = 'panic_capitulation'
      regimeLabel = 'PANIC / CAPITULATION'
      regimeColor = '#f87171'
      regimeScore = -0.85
    } else if (vixLevel >= 22 || indexTrendPct <= -3) {
      regime = 'risk_off_caution'
      regimeLabel = 'RISK-OFF CAUTION'
      regimeColor = '#fb923c'
      regimeScore = -0.4
    } else if (vixLevel < 18 && indexTrendPct >= 2) {
      regime = 'risk_on'
      regimeLabel = 'RISK-ON BULL'
      regimeColor = '#34d399'
      regimeScore = 0.65
    } else {
      regime = 'neutral'
      regimeLabel = 'NEUTRAL / CHOPPY'
      regimeColor = '#f59e0b'
      regimeScore = 0.1
    }

    // How index + RS alpha adjusts the RL / DCA score
    const macroDelta = Math.round(regimeScore * 10) // -9 to +7
    const alphaDelta = Math.max(-8, Math.min(8, Math.round(tickerAlphaPct * 1.2)))
    const finalScore = Math.max(5, Math.min(99, baseDcaScore + macroDelta + alphaDelta))

    // How index & VIX shift the target entry price
    const idealDipPrice = Number((spotPrice * (regime === 'risk_on' ? 0.975 : 0.96)).toFixed(2))
    const deepValuePrice = Number((spotPrice * (vixLevel >= 25 ? 0.90 : 0.92)).toFixed(2))

    let executionPriceMode = 'Limit at Ideal Dip (S1 / EMA21)'
    let targetEntryPrice = idealDipPrice
    let actionLabel = 'STAGE_CONSERVATIVE_DIP'
    let actionColor = '#38bdf8'
    let chaseThreshold = '4.0%'

    if (regime === 'panic_capitulation') {
      executionPriceMode = 'Deep Value Staggered Limit (S2 / SMA200)'
      targetEntryPrice = deepValuePrice
      actionLabel = finalScore >= 65 ? 'STAGE_CONSERVATIVE_DIP (DEEP)' : 'WAIT_SKIP (PROTECT CAPITAL)'
      actionColor = finalScore >= 65 ? '#f59e0b' : '#f87171'
      chaseThreshold = '2.5% (tight)'
    } else if (regime === 'risk_off_caution') {
      executionPriceMode = 'Conservative Dip Limit (S1 / EMA21)'
      targetEntryPrice = idealDipPrice
      actionLabel = finalScore >= 58 ? 'STAGE_CONSERVATIVE_DIP' : 'WAIT_SKIP'
      actionColor = finalScore >= 58 ? '#fb923c' : '#f87171'
      chaseThreshold = '3.0%'
    } else if (regime === 'risk_on' && finalScore >= 75) {
      executionPriceMode = 'Spot / Market or Tight Limit'
      targetEntryPrice = spotPrice
      actionLabel = 'STAGE_HIGH_CONVICTION (1×–1.5×)'
      actionColor = '#34d399'
      chaseThreshold = '5.0%'
    } else if (finalScore >= 58) {
      executionPriceMode = 'Standard 1× DCA (Spot or S1 Limit)'
      targetEntryPrice = regime === 'risk_on' ? spotPrice : idealDipPrice
      actionLabel = 'STAGE_STANDARD_DCA'
      actionColor = '#34d399'
      chaseThreshold = '4.0%'
    } else {
      executionPriceMode = 'Wait for Pullback to Ideal Dip'
      targetEntryPrice = idealDipPrice
      actionLabel = 'WAIT_SKIP'
      actionColor = '#94a3b8'
      chaseThreshold = '3.5%'
    }

    let tier = 'OVEREXTENDED · WAIT'
    if (finalScore >= 75) tier = 'TOP MONTHLY BUY (1×–1.5×)'
    else if (finalScore >= 58) tier = 'ACCUMULATE NOW (1×)'
    else if (finalScore >= 42) tier = 'SET LIMIT AT DIP'

    return {
      regime,
      regimeLabel,
      regimeColor,
      regimeScore,
      macroDelta,
      alphaDelta,
      finalScore,
      tier,
      idealDipPrice,
      deepValuePrice,
      targetEntryPrice,
      executionPriceMode,
      actionLabel,
      actionColor,
      chaseThreshold,
    }
  }, [indexTrendPct, vixLevel, tickerAlphaPct, baseDcaScore, spotPrice])

  function applyPreset(preset: SimPreset) {
    if (preset === 'bull_calm') {
      setIndexTrendPct(4.2)
      setVixLevel(14)
      setTickerAlphaPct(2.4)
      setBaseDcaScore(70)
    } else if (preset === 'pullback_elevated') {
      setIndexTrendPct(-4.5)
      setVixLevel(24)
      setTickerAlphaPct(1.5)
      setBaseDcaScore(66)
    } else {
      setIndexTrendPct(-10.5)
      setVixLevel(34)
      setTickerAlphaPct(-2.0)
      setBaseDcaScore(68)
    }
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em' }}>
            Trading Engine Architecture
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Visual walkthrough of each phase, bot gate checks, and how benchmark indexes affect entry prices
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link
            to="/internal/trading"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              fontSize: 12,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <ExternalLink size={13} /> Trading &amp; Scan History
          </Link>
          <Link
            to="/internal/quant"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid var(--border-active)',
              background: 'var(--accent-cyan-dim)',
              color: 'var(--accent-cyan)',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Cpu size={13} /> Model Perf
          </Link>
        </div>
      </div>

      {/* 1. Interactive 5-Stage Pipeline Flow */}
      <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17 }}>
              End-to-End Decision Pipeline
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Click any stage below to inspect what it checks and outputs
            </p>
          </div>
          <span style={{ fontSize: 11, color: '#34d399', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}>
            Phase 1 &amp; 2 Active · Phase 3 Offline Deep RL Roadmap
          </span>
        </div>

        {/* Horizontal Flow Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
            gap: 10,
            alignItems: 'stretch',
          }}
        >
          {STAGES.map((st, idx) => {
            const isSelected = st.id === activeStage
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStage(st.id)}
                style={{
                  textAlign: 'left',
                  padding: 14,
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(15, 23, 42, 0.95)' : 'var(--bg-elevated)',
                  border: isSelected ? `1.5px solid ${st.accent}` : '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  position: 'relative',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: 'IBM Plex Mono, monospace',
                      fontSize: 11,
                      fontWeight: 800,
                      color: st.accent,
                      background: `${st.accent}22`,
                      padding: '2px 7px',
                      borderRadius: 5,
                    }}
                  >
                    STEP {st.step}
                  </span>
                  <span style={{ color: st.accent }}>{st.icon}</span>
                </div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                  {st.title}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{st.subtitle}</div>
                {idx < STAGES.length - 1 && (
                  <div style={{ marginTop: 'auto', paddingTop: 4, display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-muted)' }}>
                    <span>Feeds next</span>
                    <ArrowRight size={11} />
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Selected Stage Deep Dive */}
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            background: 'rgba(8, 11, 18, 0.75)',
            border: `1px solid ${selectedStage.accent}55`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ color: selectedStage.accent }}>{selectedStage.icon}</span>
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
                Step {selectedStage.step}: What {selectedStage.title} Checks
              </span>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {selectedStage.checks.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                Outputs Passed Downstream
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selectedStage.outputs.map((out, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      borderRadius: 7,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      fontSize: 12,
                      fontFamily: 'IBM Plex Mono, monospace',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <CheckCircle2 size={13} color={selectedStage.accent} />
                    <span>{out}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
              Engine modules: {selectedStage.fileHint}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 2. How the Index Affects the Price & Entry Action */}
      <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gauge size={18} color="#a78bfa" />
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17 }}>
                How the Benchmark Index Affects Price &amp; Action
              </h2>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              The engine does not look at a ticker in isolation — it checks the market index first (SPY + VIX for US, ES3.SI for SGX, BTC for Crypto) to decide <strong>whether to buy at spot, wait for a dip limit, or skip</strong>.
            </p>
          </div>
        </div>

        {/* 3-Market Index Mapping */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <div style={{ padding: 12, borderRadius: 9, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#38bdf8', fontFamily: 'IBM Plex Mono, monospace' }}>US EQUITIES &amp; ETFs</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>SPY + ^VIX + ^TNX</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.45 }}>
              SPY vs EMA21/SMA50/SMA200 sets trend direction; VIX measures fear (&lt;16 Calm, 22–30 Elevated, &gt;30 Panic).
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 9, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#a78bfa', fontFamily: 'IBM Plex Mono, monospace' }}>SGX (.SI)</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>ES3.SI / D05.SI (STI)</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.45 }}>
              Straits Times Index ETF trend &amp; RSI gauges local Singapore market breadth before sizing SGX lots.
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 9, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', fontFamily: 'IBM Plex Mono, monospace' }}>CRYPTO</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>BTC Macro Beta Filter</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.45 }}>
              BTC trend structure acts as the index for altcoins (ETH, SOL, LINK). Weak BTC tightens altcoin entry limits.
            </div>
          </div>
        </div>

        {/* Interactive Index -> Price Simulator */}
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            background: 'rgba(8, 11, 18, 0.8)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Sliders size={15} color="var(--accent-cyan)" />
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14 }}>
                Interactive Index → Price Impact Simulator
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => applyPreset('bull_calm')}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(52,211,153,0.4)', background: 'rgba(52,211,153,0.12)', color: '#34d399', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
              >
                Calm Bull (SPY +4%, VIX 14)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('pullback_elevated')}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(251,146,60,0.4)', background: 'rgba(251,146,60,0.12)', color: '#fb923c', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
              >
                Pullback (SPY -4.5%, VIX 24)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('crash_panic')}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(248,113,113,0.4)', background: 'rgba(248,113,113,0.12)', color: '#f87171', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
              >
                Panic Selloff (SPY -10.5%, VIX 34)
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {/* Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Index 20d Return (SPY / BTC)</span>
                  <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: indexTrendPct >= 0 ? '#34d399' : '#f87171' }}>
                    {indexTrendPct >= 0 ? '+' : ''}{indexTrendPct.toFixed(1)}%
                  </span>
                </div>
                <input type="range" min={-15} max={10} step={0.5} value={indexTrendPct} onChange={(e) => setIndexTrendPct(parseFloat(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Volatility Index (^VIX)</span>
                  <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: vixLevel >= 22 ? '#fb923c' : '#34d399' }}>
                    {vixLevel}
                  </span>
                </div>
                <input type="range" min={10} max={45} step={1} value={vixLevel} onChange={(e) => setVixLevel(parseFloat(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Ticker Alpha vs Index (20d)</span>
                  <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: tickerAlphaPct >= 0 ? '#38bdf8' : '#f87171' }}>
                    {tickerAlphaPct >= 0 ? '+' : ''}{tickerAlphaPct.toFixed(1)}%
                  </span>
                </div>
                <input type="range" min={-10} max={10} step={0.5} value={tickerAlphaPct} onChange={(e) => setTickerAlphaPct(parseFloat(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Base Tech DCA</span>
                    <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>{baseDcaScore}</span>
                  </div>
                  <input type="range" min={25} max={90} step={1} value={baseDcaScore} onChange={(e) => setBaseDcaScore(parseInt(e.target.value, 10))} style={{ width: '100%' }} />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Spot Price ($)</span>
                    <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>${spotPrice}</span>
                  </div>
                  <input type="range" min={20} max={500} step={5} value={spotPrice} onChange={(e) => setSpotPrice(parseInt(e.target.value, 10))} style={{ width: '100%' }} />
                </div>
              </div>
            </div>

            {/* Live Simulated Output */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 8, background: 'var(--bg-elevated)', border: `1px solid ${sim.regimeColor}55` }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Detected Index Regime</div>
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 800, fontSize: 14, color: sim.regimeColor, marginTop: 2 }}>
                    {sim.regimeLabel}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Final DCA Score</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: sim.actionColor }}>{sim.finalScore} / 99</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>
                <div style={{ padding: 8, borderRadius: 7, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>Base Score</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{baseDcaScore}</div>
                </div>
                <div style={{ padding: 8, borderRadius: 7, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>Index Delta</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: sim.macroDelta >= 0 ? '#34d399' : '#f87171' }}>
                    {sim.macroDelta >= 0 ? '+' : ''}{sim.macroDelta} pts
                  </div>
                </div>
                <div style={{ padding: 8, borderRadius: 7, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>RS Alpha Delta</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: sim.alphaDelta >= 0 ? '#38bdf8' : '#f87171' }}>
                    {sim.alphaDelta >= 0 ? '+' : ''}{sim.alphaDelta} pts
                  </div>
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Bot Action &amp; Price Target</span>
                  <span style={{ fontSize: 11, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace', color: sim.actionColor }}>
                    {sim.actionLabel}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{sim.executionPriceMode}</span>
                  <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 800, fontSize: 18, color: '#f8fafc' }}>
                    ${sim.targetEntryPrice.toFixed(2)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <span>Ideal Dip: ${sim.idealDipPrice.toFixed(2)} · Deep Value: ${sim.deepValuePrice.toFixed(2)}</span>
                  <span>Chase Cancel: &gt;{sim.chaseThreshold}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 3. Phase Comparison + Bot Gate Checklist */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
        <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={16} color="#38bdf8" />
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16 }}>
              Phase Roadmap Summary
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              {
                badge: 'PHASE 1 · LIVE',
                color: '#34d399',
                title: 'Macro Regime + Contextual Bandit RL',
                desc: 'Adds SPY/VIX/TNX, ES3.SI, BTC regime awareness, Relative Strength alpha, and online TD weight updates.',
              },
              {
                badge: 'PHASE 2 · LIVE',
                color: '#f59e0b',
                title: 'Batch News Sentiment & Catalyst Guardrails',
                desc: 'Caches Yahoo/Google Finance headlines (3h TTL), applies ±18 pts DCA adjustment, and blocks severe negative catalysts.',
              },
              {
                badge: 'PHASE 3 · ROADMAP',
                color: '#a78bfa',
                title: 'Offline Deep RL & Portfolio Allocation',
                desc: 'Exports trading_rl_episodes trajectories to Gymnasium (PPO/SAC/CQL) for correlation-aware US/SGX/Crypto sizing.',
              },
            ].map((p) => (
              <div
                key={p.badge}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 800, fontFamily: 'IBM Plex Mono, monospace', color: p.color }}>
                  {p.badge}
                </span>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.45 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#f472b6" />
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16 }}>
              Hourly Bot Gate Checklist (Pass vs Fail)
            </h2>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Every symbol evaluated in <strong>Scan History</strong> must pass all sequential gates before a proposal is staged:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { gate: '1. Min DCA Floor', pass: 'Score ≥ env floor (e.g. 58+)', fail: 'WAIT_SKIP logged' },
              { gate: '2. Phase 1 RL & Sizing', pass: 'Q ≥ 0% · 0.75×–1.5× regime mult', fail: 'Penalized / capped in Risk-Off' },
              { gate: '3. Phase 2 News Risk', pass: 'No severe negative catalyst', fail: 'Blocked / CANCEL_NEWS_RISK' },
              { gate: '4. 25% Concentration Cap', pass: 'Ticker ≤ 25% of budget', fail: 'Blocked (concentration_cap)' },
              { gate: '5. Bot Wallet Cash', pass: 'Cost ≤ unreserved balance', fail: 'Insufficient Bot Wallet' },
              { gate: '6. ATR & Exit Trailing', pass: 'Hold above EMA21 - 0.5×ATR', fail: 'ATR / Risk-Off Profit Lock' },
            ].map((g) => (
              <div
                key={g.gate}
                style={{
                  padding: '9px 10px',
                  borderRadius: 8,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: 11.5,
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{g.gate}</span>
                <div style={{ display: 'flex', gap: 10, fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>
                  <span style={{ color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <TrendingUp size={11} /> {g.pass}
                  </span>
                  <span style={{ color: '#f87171', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <XCircle size={11} /> {g.fail}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
