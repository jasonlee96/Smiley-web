export type AssetType = 'stock' | 'etf' | 'crypto'
export type Timeframe = '1h' | '4h' | '1d' | '1w'
export type TechnicalSignal = 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell'

export interface OhlcvBar {
  time: number
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface ChartDataPoint extends OhlcvBar {
  sma20: number | null
  sma50: number | null
  ema21: number | null
  bbUpper: number | null
  bbMiddle: number | null
  bbLower: number | null
  rsi: number | null
  macd: number | null
  macdSignal: number | null
  macdHist: number | null
}

export interface MovingAverageRow {
  label: string
  period: number
  type: 'SMA' | 'EMA'
  value: number | null
  distancePct: number | null
  signal: 'bullish' | 'bearish' | 'neutral'
}

export interface TechnicalIndicators {
  price: number
  changePct: number
  barCount: number
  movingAverages: {
    sma20: number | null
    sma50: number | null
    sma200: number | null
    ema9: number | null
    ema21: number | null
    ema50: number | null
    ema200: number | null
    alignment: 'bullish_stack' | 'bearish_stack' | 'mixed'
    goldenCross: boolean
    deathCross: boolean
    rows: MovingAverageRow[]
  }
  rsi: {
    value: number
    prev: number
    slope5: number
    state: 'overbought' | 'oversold' | 'bullish' | 'bearish' | 'neutral'
  }
  stochastic: {
    k: number
    d: number
    state: 'overbought' | 'oversold' | 'bullish' | 'bearish'
  }
  macd: {
    macd: number
    signal: number
    histogram: number
    prevHistogram: number
    state: 'bullish_cross' | 'bearish_cross' | 'bullish_momentum' | 'bearish_momentum'
  }
  bollinger: {
    upper: number
    middle: number
    lower: number
    percentB: number
    bandwidthPct: number
    squeeze: boolean
  }
  atr: {
    value: number
    pct: number
  }
  volume: {
    latest: number
    avg20: number
    rvol: number
  }
  structure: {
    periodHigh: number
    periodLow: number
    rangePositionPct: number
    supportLevels: number[]
    resistanceLevels: number[]
  }
  composite: {
    score: number
    signal: TechnicalSignal
    trendScore: number
    momentumScore: number
    structureScore: number
  }
  chartSeries: ChartDataPoint[]
}

export interface TradingAiAnalysis {
  bias: 'bullish' | 'bearish' | 'neutral'
  confidence: number
  regime: 'trending_up' | 'trending_down' | 'ranging' | 'high_volatility' | 'breakout_squeeze'
  summary: string
  bull_thesis: string[]
  bear_thesis: string[]
  key_observations: string[]
  trade_setup: {
    direction: 'long' | 'short' | 'wait'
    entry_zone: string
    stop_loss: string
    targets: string[]
    risk_reward: string
    position_sizing_note: string
    invalidation: string
  }
  phase1?: {
    enabled: boolean
    macro_regime: string
    macro_summary: string
    benchmark_symbol: string
    alpha_5d_pct: number
    alpha_20d_pct: number
    rs_label: string
    rl_action: string
    rl_q_score: number
    rl_confidence_pct: number
    dca_score: number
    dca_label: string
    rationale_tag: string
  }
  phase2?: {
    enabled: boolean
    sentiment_score: number
    sentiment_label: string
    dominant_catalyst: string
    event_risk_flag: string
    dca_score_adjustment: number
    article_count: number
    top_headline: string | null
    top_publisher: string | null
    summary_line: string
  }
  engine: 'quant-engine' | 'claude-cli'
  prompt_for_chat: string
  generated_at: string
}

export interface TradingSnapshot {
  id: number
  symbol: string
  asset_type: AssetType
  timeframe: Timeframe
  currency: string
  name: string
  exchange: string
  price: number
  change_pct: number
  ohlcv: OhlcvBar[]
  indicators: TechnicalIndicators
  technical_score: number
  technical_signal: TechnicalSignal
  ai_analysis: TradingAiAnalysis | null
  fetched_at: string
}

export interface WatchlistItem {
  id: number
  symbol: string
  asset_type: AssetType
  name: string
  timeframe: Timeframe
  notes: string | null
  target_above: number | null
  target_below: number | null
  alerts_enabled: boolean
  created_at: string
  latest: {
    snapshot_id: number
    currency: string
    exchange: string
    price: number
    change_pct: number
    technical_score: number
    technical_signal: TechnicalSignal
    rsi: number | null
    atr_pct: number | null
    bb_squeeze: boolean
    ai_bias: 'bullish' | 'bearish' | 'neutral' | null
    setup_direction: 'long' | 'short' | 'wait' | null
    fetched_at: string
  } | null
}

export interface TradingAlert {
  id: number
  symbol: string
  asset_type: AssetType
  timeframe: Timeframe
  alert_type: 'signal_flip' | 'entry_zone' | 'key_level' | 'rsi_extreme' | 'squeeze_breakout' | 'price_target'
  severity: 'bullish' | 'bearish' | 'warning' | 'info'
  title: string
  message: string
  price: number
  read: boolean
  slack_sent: boolean
  created_at: string
}

export interface TradingMonitorSettings {
  monitor_enabled: boolean
  slack_enabled: boolean
  slack_webhook_url: string
  slack_bot_token: string
  slack_channel: string
  slack_webhook_set?: boolean
  slack_token_set?: boolean
  notify_signal_flip: boolean
  notify_key_levels: boolean
  notify_extreme_rsi: boolean
  notify_price_targets: boolean
  scan_markets?: string[]
  phase1_simulate_enabled?: boolean
  phase1_real_enabled?: boolean
  phase2_simulate_enabled?: boolean
  phase2_real_enabled?: boolean
  simulate_buy_cooldown_days?: number
  real_buy_cooldown_days?: number
}

export interface PhaseOnboardingConfig {
  phase1_simulate_enabled: boolean
  phase1_real_enabled: boolean
  phase2_simulate_enabled: boolean
  phase2_real_enabled: boolean
  simulate_markets?: string[]
  real_markets?: string[]
}

export interface SnapshotHistoryItem {
  id: number
  symbol: string
  timeframe: Timeframe
  price: number
  change_pct: number
  technical_score: number
  technical_signal: TechnicalSignal
  ai_bias: 'bullish' | 'bearish' | 'neutral' | null
  fetched_at: string
}

export interface DcaOpportunity {
  dca_score: number
  dca_tier: 'top_buy' | 'accumulate' | 'limit_dip' | 'wait_extended'
  dca_label: string
  drawdown_from_high_pct: number
  dist_sma200_pct: number | null
  dist_sma50_pct: number | null
  ideal_dip_price: number
  deep_value_price: number
  unit_100_shares: number
  unit_100_at_dip: number
  lot_100_cost: number
  lot_100_at_dip: number
  reasons: string[]
  rl_q_score?: number
  macro_regime?: string
  relative_strength_pct?: number
}

export interface DcaRankedItem {
  rank: number
  watchlist_id: number
  symbol: string
  asset_type: AssetType
  name: string
  timeframe: Timeframe
  currency: string
  exchange: string
  price: number
  change_pct: number
  technical_score: number
  technical_signal: TechnicalSignal
  rsi: number | null
  sma200: number | null
  sma50: number | null
  support_s1: number | null
  period_high: number | null
  ai_bias: 'bullish' | 'bearish' | 'neutral' | null
  ai_summary: string | null
  dca: DcaOpportunity | null
  holding: {
    total_units: number
    total_invested: number
    avg_cost: number
    tranche_count: number
    market_value: number
    unrealized_pnl: number
    unrealized_pnl_pct: number
    below_avg_cost: boolean
  } | null
  fetched_at: string | null
}

export interface AccumulationEntry {
  id: number
  symbol: string
  asset_type: AssetType
  currency: string
  side?: 'BUY' | 'SELL'
  trade_env?: 'SIMULATE' | 'REAL'
  units: number
  price_per_unit: number
  total_amount: number
  realized_pnl?: number | null
  lot_label: string
  bought_at: string
  notes: string | null
  created_at: string
}

export interface AccumulationHolding {
  symbol: string
  name: string
  asset_type: AssetType
  currency: string
  trade_env?: 'SIMULATE' | 'REAL'
  total_units: number
  bought_units?: number
  sold_units?: number
  sellable_units?: number
  total_invested: number
  avg_cost: number
  current_price: number
  market_value: number
  unrealized_pnl: number
  unrealized_pnl_pct: number
  realized_pnl?: number
  tranche_count: number
  last_bought_at: string
  below_avg_cost: boolean
}

export interface AccumulationsResponse {
  totals: {
    total_invested: number
    total_market_value: number
    total_unrealized_pnl: number
    total_unrealized_pnl_pct: number
    total_realized_pnl?: number
    total_tranches: number
    holdings_count: number
  }
  holdings: AccumulationHolding[]
  entries: AccumulationEntry[]
}

export interface TradingOrderProposal {
  id: number
  symbol: string
  name: string
  asset_type: AssetType
  market: string
  currency: string
  side: string
  qty: number
  proposed_price: number
  total_estimated_cost: number
  lot_label: string
  trade_env: 'SIMULATE' | 'REAL'
  proposed_dca_score: number
  proposed_rsi: number | null
  proposed_signal: string
  proposal_reason: string
  source: 'bot_hourly' | 'bot_discovery' | 'bot_take_profit' | 'manual'
  status: 'pending_approval' | 'executed' | 'cancelled_bot_stale' | 'rejected_user' | 'failed'
  still_worth_it: boolean
  bot_review_count: number
  current_price: number
  current_dca_score: number
  current_rsi: number | null
  price_drift_pct: number
  avg_cost_basis?: number | null
  realized_pnl?: number | null
  rl_q_score?: number | null
  macro_regime?: string | null
  relative_strength_pct?: number | null
  news_sentiment_score?: number | null
  news_catalyst_tag?: string | null
  news_headline_summary?: string | null
  last_bot_review_note: string | null
  last_bot_review_at: string | null
  moomoo_order_id: string | null
  broker_order_status?: string | null
  filled_qty?: number | null
  filled_avg_price?: number | null
  accum_logged?: boolean
  execution_note: string | null
  created_at: string
  reviewed_at: string | null
}

export interface ProposalsResponse {
  pending_count: number
  proposals: TradingOrderProposal[]
}

export interface BotWalletResponse {
  budget: {
    trade_env?: 'SIMULATE' | 'REAL'
    allocated_budget: number
    used_budget: number
    sell_proceeds_recycled?: number
    realized_profit?: number
    reserved_pending: number
    available_bot_balance: number
    unreserved_bot_balance: number
  }
  moomoo: {
    connected: boolean
    acc_id: string | null
    trd_env: string
    currency: string
    cash: number | null
    total_assets: number | null
    market_val: number | null
    buying_power: number | null
    us_cash?: number | null
    sg_cash?: number | null
    usd_assets?: number | null
    sgd_assets?: number | null
    error?: string
  }
}

export interface MarketDiscoveryItem {
  rank: number
  symbol: string
  name: string
  asset_type: AssetType
  market: 'US' | 'SGX' | 'CRYPTO'
  category: string
  thesis_hook: string
  currency: string
  exchange: string
  price: number
  change_pct: number
  technical_score: number
  technical_signal: TechnicalSignal
  rsi: number | null
  sma200: number | null
  support_s1: number | null
  dca: DcaOpportunity
  discovery_reasons: string[]
  why_propose_summary: string
  fetched_at: string
}

export interface MarketRegimeSnapshot {
  market: 'US' | 'SGX' | 'CRYPTO'
  regime: 'risk_on' | 'neutral' | 'risk_off' | 'risk_off_caution' | 'panic_capitulation'
  regime_score: number
  regime_label: string
  benchmark_symbol: string
  benchmark_price: number
  benchmark_return_5d: number
  benchmark_return_20d: number
  benchmark_return_5d_pct?: number
  benchmark_return_20d_pct?: number
  benchmark_above_sma50: boolean
  benchmark_above_sma200: boolean
  benchmark_rsi: number
  vix_level: number | null
  tnx_yield: number | null
  us10y_yield?: number | null
  summary: string
  summary_note?: string
  fetched_at: string
}

export interface TickerNewsSentimentSummary {
  symbol: string
  sentiment_score?: number
  avg_sentiment_score?: number
  sentiment_label:
    | 'BULLISH CATALYST'
    | 'POSITIVE SENTIMENT'
    | 'NEUTRAL NEWS'
    | 'BEARISH HEADWINDS'
    | 'SEVERE NEGATIVE RISK'
  dominant_catalyst: string
  event_risk_flag: string
  dca_score_adjustment: number
  article_count: number
  top_headline: string | null
  top_publisher: string | null
  summary_line: string
  fetched_at: string
}

export interface RlWeightDelta {
  key: string
  label: string
  before: number
  after: number
  delta: number
}

export interface RlTuningLogEntry {
  id: number
  trigger_source: string
  policy_key: string
  live_episodes_checked: number
  live_episodes_updated: number
  replay_samples_used: number
  excluded_budget_noise: number
  win_rate_before_pct: number
  win_rate_after_pct: number
  avg_reward_before: number
  avg_reward_after: number
  weights_before_json: Record<string, number>
  weights_after_json: Record<string, number>
  weight_deltas_json: RlWeightDelta[]
  summary_note: string
  duration_ms: number
  created_at: string
}

export interface RlStatusResponse {
  policy: {
    policy_key?: string
    version?: string
    policy_version?: number | string
    total_episodes?: number
    episodes_trained?: number
    win_episodes?: number
    loss_episodes?: number
    win_rate_pct: number
    avg_reward_pct?: number
    cumulative_reward_pct?: number
    cumulative_reward?: number
    weights: Record<string, number>
  }
  regimes: {
    US: MarketRegimeSnapshot
    SGX: MarketRegimeSnapshot
    CRYPTO: MarketRegimeSnapshot
  }
  news_feed?: TickerNewsSentimentSummary[]
  tuning_logs?: RlTuningLogEntry[]
  onboarding_config?: PhaseOnboardingConfig
}

export interface DividendCalendarTicker {
  symbol: string
  name: string
  asset_type: AssetType
  currency: string
  price: number
  in_watchlist: boolean
  held_qty: number
  avg_cost: number | null
  trailing_12m_dps: number
  trailing_yield_pct: number
  yield_on_cost_pct: number | null
  payout_frequency: 'Monthly' | 'Quarterly' | 'Semi-Annual' | 'Annual' | 'None'
  payout_months: number[]
  monthly_dps: Record<number, number>
  est_annual_held: number
  est_annual_sim: number
  last_div_date: string | null
  last_div_amount: number | null
}

export interface DividendCalendarMonthPayout {
  symbol: string
  name: string
  currency: string
  in_watchlist: boolean
  held_qty: number
  payout_frequency: string
  dps: number
  est_held_payout: number
  est_sim_payout: number
  trailing_yield_pct: number
}

export interface DividendCalendarMonth {
  month: number
  label: string
  payouts: DividendCalendarMonthPayout[]
  total_held_by_ccy: Record<string, number>
  total_sim_by_ccy: Record<string, number>
}

export interface DividendCalendarResponse {
  trd_env: string
  sim_invest: number
  annual_held_by_ccy: Record<string, number>
  tickers: DividendCalendarTicker[]
  months: DividendCalendarMonth[]
  generated_at: string
}

export interface ReconciliationOpenPosition {
  symbol: string
  units: number
  avgCost: number
  costBasis: number
  lastPrice: number | null
  marketValue: number | null
  unrealizedPnl: number | null
  unrealizedPct: number | null
}

export interface ReconciliationEnv {
  tradeEnv: 'SIMULATE' | 'REAL'
  budget: {
    trade_env: 'SIMULATE' | 'REAL'
    allocated_budget: number
    used_budget: number
    sell_proceeds_recycled: number
    realized_profit: number
    reserved_pending: number
    available_bot_balance: number
    unreserved_bot_balance: number
  }
  realizedPnl: number
  unrealizedPnl: number
  netPnl: number
  openPositions: ReconciliationOpenPosition[]
}

export interface TradingReconciliationReport {
  ranAt: string
  allInPlan: boolean
  warnings: string[]
  planStatus: {
    monitorEnabled: boolean
    phase1SimulateEnabled: boolean
    phase1RealEnabled: boolean
    phase2SimulateEnabled: boolean
    phase2RealEnabled: boolean
    rlPolicyKey: string | null
    rlEpisodesTrained: number
    rlWinEpisodes: number
    rlLossEpisodes: number
    rlAvgReward: number | null
    newsCachedCount: number
    newsLatestAt: string | null
    lastMonitorRunAt: string | null
    lastMonitorStatus: string | null
    unloggedExecutedOrders: number
    pendingApprovalsCount: number
  }
  watchlist: {
    total: number
    alertsEnabledCount: number
    freshSnapshotsCount: number
    staleOrMissingSymbols: string[]
    unwatchedOpenHoldings: string[]
  }
  environments: {
    SIMULATE: ReconciliationEnv
    REAL: ReconciliationEnv
  }
}

export interface PortfolioHolding {
  symbol: string
  name: string
  asset_type: AssetType
  currency: string
  trade_env: 'SIMULATE' | 'REAL'
  total_units: number
  bought_units: number
  sold_units: number
  sellable_units: number
  total_invested: number
  avg_cost: number
  current_price: number
  day_change_pct: number | null
  market_value: number
  weight_pct: number
  unrealized_pnl: number
  unrealized_pnl_pct: number
  realized_pnl: number
  total_return: number
  tranche_count: number
  last_bought_at: string
  below_avg_cost: boolean
  price_updated_at: string | null
}

export interface PortfolioAccount {
  id: 'SIMULATE' | 'REAL'
  label: string
  trade_env: 'SIMULATE' | 'REAL'
  budget: BotWalletResponse['budget']
  moomoo: BotWalletResponse['moomoo']
  summary: {
    holdings_count: number
    total_invested: number
    total_market_value: number
    cash_available: number
    total_account_value: number
    unrealized_pnl: number
    unrealized_pnl_pct: number
    realized_pnl: number
    net_pnl: number
    net_return_pct: number
  }
  leaders: {
    best_performer: PortfolioHolding | null
    worst_performer: PortfolioHolding | null
    top_gainer_dollar: PortfolioHolding | null
    largest_position: PortfolioHolding | null
  }
  allocation: Array<{
    asset_type: string
    market_value: number
    invested: number
    count: number
    pct: number
  }>
  holdings: PortfolioHolding[]
}

export interface PortfolioDashboardResponse {
  generated_at: string
  active_trade_env: 'SIMULATE' | 'REAL'
  combined: {
    holdings_count: number
    total_invested: number
    total_market_value: number
    cash_available: number
    total_account_value: number
    unrealized_pnl: number
    unrealized_pnl_pct: number
    realized_pnl: number
    net_pnl: number
    net_return_pct: number
    best_account_id: 'SIMULATE' | 'REAL' | null
    best_performer: PortfolioHolding | null
    worst_performer: PortfolioHolding | null
    top_gainer_dollar: PortfolioHolding | null
    largest_position: PortfolioHolding | null
  }
  accounts: PortfolioAccount[]
  recent_trades: AccumulationEntry[]
}
