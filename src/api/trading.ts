import client from './client'
import type {
  AssetType,
  Timeframe,
  TradingSnapshot,
  WatchlistItem,
  SnapshotHistoryItem,
  TradingAlert,
  TradingMonitorSettings,
  DcaRankedItem,
  AccumulationsResponse,
  AccumulationEntry,
  TradingOrderProposal,
  ProposalsResponse,
  BotWalletResponse,
  MarketDiscoveryItem,
  RlStatusResponse,
  PhaseOnboardingConfig,
  DividendCalendarResponse,
} from '../types/trading'

export const tradingApi = {
  getWatchlist: () =>
    client.get<WatchlistItem[]>('/trading/watchlist').then((r) => r.data),

  addToWatchlist: (payload: {
    symbol: string
    asset_type?: AssetType
    timeframe?: Timeframe
    name?: string
    notes?: string
  }) =>
    client
      .post<{ item: WatchlistItem; snapshot: TradingSnapshot | null }>('/trading/watchlist', payload, {
        timeout: 25000,
      })
      .then((r) => r.data),

  removeFromWatchlist: (id: number) =>
    client.delete<{ ok: boolean }>(`/trading/watchlist/${id}`).then((r) => r.data),

  updateWatchlistItem: (
    id: number,
    payload: {
      target_above?: number | string | null
      target_below?: number | string | null
      alerts_enabled?: boolean
      timeframe?: Timeframe
      notes?: string | null
    },
  ) => client.patch<WatchlistItem>(`/trading/watchlist/${id}`, payload).then((r) => r.data),

  getAlerts: (limit = 40) =>
    client
      .get<{ unread_count: number; alerts: TradingAlert[] }>('/trading/alerts', { params: { limit } })
      .then((r) => r.data),

  markAlertsRead: () =>
    client.patch<{ ok: boolean }>('/trading/alerts/read').then((r) => r.data),

  getSettings: () =>
    client.get<TradingMonitorSettings>('/trading/settings').then((r) => r.data),

  saveSettings: (payload: Partial<TradingMonitorSettings>) =>
    client.put<TradingMonitorSettings>('/trading/settings', payload).then((r) => r.data),

  testSlack: (payload?: Partial<TradingMonitorSettings>) =>
    client.post<{ ok: boolean; error?: string }>('/trading/settings/test-slack', payload || {}).then((r) => r.data),

  runMonitorNow: () =>
    client
      .post<{ scanned: number; alertsTriggered: number; slackSent: number; alerts: TradingAlert[] }>(
        '/trading/monitor/run',
        {},
        { timeout: 60000 },
      )
      .then((r) => r.data),

  refreshWatchlist: () =>
    client
      .post<{ ok: boolean; total: number; succeeded: number; failed: number }>(
        '/trading/watchlist/refresh',
        {},
        { timeout: 45000 },
      )
      .then((r) => r.data),

  fetchTicker: (payload: { symbol: string; asset_type?: AssetType; timeframe?: Timeframe }) =>
    client
      .post<TradingSnapshot>('/trading/fetch', payload, { timeout: 25000 })
      .then((r) => r.data),

  analyzeTicker: (payload: {
    symbol: string
    asset_type?: AssetType
    timeframe?: Timeframe
    use_claude?: boolean
  }) =>
    client
      .post<TradingSnapshot>('/trading/analyze', payload, { timeout: 60000 })
      .then((r) => r.data),

  getSnapshots: (symbol: string, params?: { timeframe?: Timeframe; asset_type?: AssetType }) =>
    client
      .get<{ latest: TradingSnapshot | null; history: SnapshotHistoryItem[] }>(
        `/trading/snapshots/${encodeURIComponent(symbol)}`,
        { params },
      )
      .then((r) => r.data),

  getDcaRanking: () =>
    client
      .get<DcaRankedItem[]>('/trading/dca-ranking', { timeout: 35000 })
      .then((r) => r.data),

  getAccumulations: () =>
    client.get<AccumulationsResponse>('/trading/accumulations').then((r) => r.data),

  addAccumulation: (payload: {
    symbol: string
    asset_type?: AssetType
    currency?: string
    units: number
    price_per_unit: number
    total_amount?: number
    lot_label?: string
    bought_at?: string
    notes?: string
  }) => client.post<AccumulationEntry>('/trading/accumulations', payload).then((r) => r.data),

  deleteAccumulation: (id: number) =>
    client.delete<{ ok: boolean }>(`/trading/accumulations/${id}`).then((r) => r.data),

  getProposals: () =>
    client.get<ProposalsResponse>('/trading/proposals').then((r) => r.data),

  createProposal: (payload: {
    symbol: string
    name?: string
    asset_type?: AssetType
    currency?: string
    side?: 'BUY' | 'SELL'
    qty: number
    proposed_price: number
    lot_label?: string
    trade_env?: 'SIMULATE' | 'REAL'
    proposed_dca_score?: number
    proposed_rsi?: number | null
    proposed_signal?: string
    proposal_reason?: string
  }) => client.post<TradingOrderProposal>('/trading/proposals', payload).then((r) => r.data),

  runBotProposalReview: (id?: number) =>
    client
      .post<{
        ok: boolean
        proposal?: TradingOrderProposal
        reviewed?: number
        cancelledStale?: number
        newlyStaged?: number
      }>('/trading/proposals/bot-review', id != null ? { id } : {}, { timeout: 45000 })
      .then((r) => r.data),

  approveProposal: (
    id: number,
    payload?: {
      execute_on_moomoo?: boolean
      trade_env?: 'SIMULATE' | 'REAL'
      execution_price?: number
      qty?: number
    },
  ) =>
    client
      .post<TradingOrderProposal>(`/trading/proposals/${id}/approve`, payload || {}, { timeout: 25000 })
      .then((r) => r.data),

  rejectProposal: (id: number) =>
    client.post<TradingOrderProposal>(`/trading/proposals/${id}/reject`, {}).then((r) => r.data),

  getBotWallet: (trd_env?: 'SIMULATE' | 'REAL') =>
    client
      .get<BotWalletResponse>('/trading/bot-wallet', { params: trd_env ? { trd_env } : undefined })
      .then((r) => r.data),

  updateBotWallet: (payload: number | { allocated_budget: number; trade_env?: 'SIMULATE' | 'REAL' }) =>
    client
      .put<{ ok: boolean; budget: BotWalletResponse['budget'] }>(
        '/trading/bot-wallet',
        typeof payload === 'number' ? { allocated_budget: payload } : payload,
      )
      .then((r) => r.data),

  getMarketDiscovery: (refresh = false) =>
    client
      .get<MarketDiscoveryItem[]>('/trading/market-discovery', {
        params: refresh ? { refresh: 'true' } : undefined,
        timeout: 45000,
      })
      .then((r) => r.data),

  getRlStatus: () =>
    client.get<RlStatusResponse>('/trading/rl-status', { timeout: 30000 }).then((r) => r.data),

  updatePhaseConfig: (payload: Partial<PhaseOnboardingConfig>) =>
    client
      .put<{ ok: boolean; onboarding_config: PhaseOnboardingConfig }>('/trading/phase-config', payload)
      .then((r) => r.data),

  refreshNewsBatch: () =>
    client.post('/trading/news-refresh', {}, { timeout: 45000 }).then((r) => r.data),

  triggerRlTune: () =>
    client.post('/trading/rl-tune', {}, { timeout: 60000 }).then((r) => r.data),

  getDividendCalendar: (trd_env: 'ALL' | 'SIMULATE' | 'REAL' = 'ALL', sim_invest = 1000) =>
    client
      .get<DividendCalendarResponse>('/trading/dividend-calendar', {
        params: { trd_env, sim_invest },
        timeout: 45000,
      })
      .then((r) => r.data),

  getReconciliation: (sendPush = false) =>
    client
      .get<import('../types/trading').TradingReconciliationReport>('/trading/reconciliation', {
        params: sendPush ? { push: 'true' } : undefined,
        timeout: 30000,
      })
      .then((r) => r.data),

  getScanHistory: (
    trade_env?: 'SIMULATE' | 'REAL',
    limit = 150,
    outcome?: 'pass' | 'fail',
    source?: 'watchlist' | 'discovery',
  ) =>
    client
      .get<{
        logs: Array<{
          id: number
          scan_run_id: string
          trade_env: 'SIMULATE' | 'REAL'
          source: 'watchlist' | 'discovery'
          symbol: string
          market: string
          price: number | null
          dca_score: number | null
          min_dca_floor: number | null
          rl_q_score: number | null
          macro_regime: string | null
          news_risk: string | null
          est_cost: number | null
          unreserved_balance: number | null
          outcome: 'pass' | 'fail'
          failed_gate: string | null
          reason: string
          conditions: Array<{ gate: string; pass: boolean; detail: string }>
          created_at: string
        }>
      }>('/trading/scan-history', {
        params: {
          ...(trade_env ? { trade_env } : {}),
          ...(outcome ? { outcome } : {}),
          ...(source ? { source } : {}),
          limit,
        },
      })
      .then((r) => r.data),

  getPortfolio: async (): Promise<import('../types/trading').PortfolioDashboardResponse> => {
    try {
      const r = await client.get<import('../types/trading').PortfolioDashboardResponse>('/trading/portfolio', {
        timeout: 25000,
      })
      return r.data
    } catch (err: any) {
      if (err?.response?.status !== 404) throw err
      // Fallback when smiley-api hasn't been restarted with /trading/portfolio yet:
      // reconstruct per-account holdings from /trading/accumulations entries + /trading/bot-wallet
      const [accum, simWallet, realWallet, watchlist] = await Promise.all([
        client.get<AccumulationsResponse>('/trading/accumulations').then((r) => r.data),
        client.get<BotWalletResponse>('/trading/bot-wallet', { params: { trd_env: 'SIMULATE' } }).then((r) => r.data),
        client.get<BotWalletResponse>('/trading/bot-wallet', { params: { trd_env: 'REAL' } }).then((r) => r.data),
        client.get<WatchlistItem[]>('/trading/watchlist').then((r) => r.data).catch(() => [] as WatchlistItem[]),
      ])

      const priceMap = new Map<string, { price: number; change_pct: number | null; name: string; currency: string }>()
      for (const h of accum.holdings || []) {
        priceMap.set(h.symbol, {
          price: h.current_price,
          change_pct: null,
          name: h.name || h.symbol,
          currency: h.currency || 'USD',
        })
      }
      for (const w of watchlist) {
        if (w.latest?.price != null) {
          priceMap.set(w.symbol, {
            price: Number(w.latest.price),
            change_pct: w.latest.change_pct != null ? Number(w.latest.change_pct) : null,
            name: w.name || w.symbol,
            currency: w.latest.currency || 'USD',
          })
        }
      }

      const buildAcc = (
        env: 'SIMULATE' | 'REAL',
        label: string,
        wallet: BotWalletResponse,
      ): import('../types/trading').PortfolioAccount => {
        const entries = [...(accum.entries || [])]
          .filter((e) => (e.trade_env || 'SIMULATE') === env)
          .sort((a, b) => a.bought_at.localeCompare(b.bought_at) || a.id - b.id)

        const map = new Map<string, any>()
        for (const e of entries) {
          const sym = e.symbol.toUpperCase()
          const side = (e.side || 'BUY').toUpperCase()
          let item = map.get(sym)
          if (!item) {
            item = {
              symbol: sym,
              asset_type: e.asset_type,
              currency: e.currency || 'USD',
              bought_units: 0,
              sold_units: 0,
              remaining_units: 0,
              avg_cost: 0,
              remaining_cost_basis: 0,
              realized_pnl: 0,
              tranche_count: 0,
              last_bought_at: e.bought_at,
            }
            map.set(sym, item)
          }
          if (side === 'SELL') {
            const sellUnits = Math.min(e.units, item.remaining_units > 0 ? item.remaining_units : e.units)
            const costRemoved = sellUnits * item.avg_cost
            const rowPnl = e.realized_pnl != null ? e.realized_pnl : e.total_amount - costRemoved
            item.sold_units += e.units
            item.remaining_units = Math.max(0, item.remaining_units - e.units)
            item.remaining_cost_basis = Math.max(0, item.remaining_units * item.avg_cost)
            item.realized_pnl += rowPnl
          } else {
            item.bought_units += e.units
            item.remaining_units += e.units
            item.remaining_cost_basis += e.total_amount
            item.avg_cost = item.remaining_units > 0 ? item.remaining_cost_basis / item.remaining_units : 0
            item.tranche_count += 1
            item.last_bought_at = e.bought_at
          }
        }

        const rawHoldings = Array.from(map.values())
          .filter((h) => h.remaining_units > 0 || h.realized_pnl !== 0)
          .map((h) => {
            const snap = priceMap.get(h.symbol)
            const currentPrice = snap?.price ?? h.avg_cost
            const marketValue = h.remaining_units * currentPrice
            const unrealizedPnl = h.remaining_units > 0 ? marketValue - h.remaining_cost_basis : 0
            const unrealizedPnlPct = h.remaining_cost_basis > 0 ? (unrealizedPnl / h.remaining_cost_basis) * 100 : 0
            return {
              symbol: h.symbol,
              name: snap?.name || h.symbol,
              asset_type: h.asset_type,
              currency: snap?.currency || h.currency,
              trade_env: env,
              total_units: h.remaining_units,
              bought_units: h.bought_units,
              sold_units: h.sold_units,
              sellable_units: h.remaining_units,
              total_invested: h.remaining_cost_basis,
              avg_cost: h.avg_cost,
              current_price: currentPrice,
              day_change_pct: snap?.change_pct ?? null,
              market_value: marketValue,
              weight_pct: 0,
              unrealized_pnl: unrealizedPnl,
              unrealized_pnl_pct: unrealizedPnlPct,
              realized_pnl: h.realized_pnl,
              total_return: unrealizedPnl + h.realized_pnl,
              tranche_count: h.tranche_count,
              last_bought_at: h.last_bought_at,
              below_avg_cost: h.remaining_units > 0 && currentPrice < h.avg_cost,
              price_updated_at: null,
            }
          })

        const totalMarketValue = rawHoldings.reduce((s, h) => s + h.market_value, 0)
        const totalInvested = rawHoldings.reduce((s, h) => s + h.total_invested, 0)
        const totalUnrealized = totalMarketValue - totalInvested
        const totalRealized = Array.from(map.values()).reduce((s, h) => s + h.realized_pnl, 0)
        const netPnl = totalUnrealized + totalRealized
        const allocBudget = wallet.budget?.allocated_budget || 0
        const holdings = rawHoldings
          .map((h) => ({ ...h, weight_pct: totalMarketValue > 0 && h.total_units > 0 ? (h.market_value / totalMarketValue) * 100 : 0 }))
          .sort((a, b) => b.unrealized_pnl_pct - a.unrealized_pnl_pct)
        const open = holdings.filter((h) => h.total_units > 0)

        const allocMap = new Map<string, { asset_type: string; market_value: number; invested: number; count: number }>()
        for (const h of open) {
          const cur = allocMap.get(h.asset_type) || { asset_type: h.asset_type, market_value: 0, invested: 0, count: 0 }
          cur.market_value += h.market_value
          cur.invested += h.total_invested
          cur.count += 1
          allocMap.set(h.asset_type, cur)
        }

        return {
          id: env,
          label,
          trade_env: env,
          budget: wallet.budget,
          moomoo: wallet.moomoo,
          summary: {
            holdings_count: open.length,
            total_invested: totalInvested,
            total_market_value: totalMarketValue,
            cash_available: wallet.budget?.available_bot_balance ?? 0,
            total_account_value: totalMarketValue + (wallet.budget?.available_bot_balance ?? 0),
            unrealized_pnl: totalUnrealized,
            unrealized_pnl_pct: totalInvested > 0 ? (totalUnrealized / totalInvested) * 100 : 0,
            realized_pnl: totalRealized,
            net_pnl: netPnl,
            net_return_pct: allocBudget > 0 ? (netPnl / allocBudget) * 100 : totalInvested > 0 ? (netPnl / totalInvested) * 100 : 0,
          },
          leaders: {
            best_performer: open[0] || null,
            worst_performer: open.length > 0 ? open[open.length - 1] : null,
            top_gainer_dollar: open.length > 0 ? [...open].sort((a, b) => b.unrealized_pnl - a.unrealized_pnl)[0] : null,
            largest_position: open.length > 0 ? [...open].sort((a, b) => b.market_value - a.market_value)[0] : null,
          },
          allocation: Array.from(allocMap.values()).map((a) => ({
            ...a,
            pct: totalMarketValue > 0 ? (a.market_value / totalMarketValue) * 100 : 0,
          })),
          holdings,
        }
      }

      const accounts = [
        buildAcc('SIMULATE', 'Paper Trading (SIMULATE)', simWallet),
        buildAcc('REAL', 'Live Moomoo (REAL)', realWallet),
      ]
      const allOpen = accounts.flatMap((a) => a.holdings.filter((h) => h.total_units > 0))
      const combinedInvested = accounts.reduce((s, a) => s + a.summary.total_invested, 0)
      const combinedMkt = accounts.reduce((s, a) => s + a.summary.total_market_value, 0)
      const combinedCash = accounts.reduce((s, a) => s + a.summary.cash_available, 0)
      const combinedUnrealized = combinedMkt - combinedInvested
      const combinedRealized = accounts.reduce((s, a) => s + a.summary.realized_pnl, 0)
      const combinedNet = combinedUnrealized + combinedRealized
      const combinedAlloc = accounts.reduce((s, a) => s + (a.budget?.allocated_budget || 0), 0)
      const sortedPct = [...allOpen].sort((a, b) => b.unrealized_pnl_pct - a.unrealized_pnl_pct)
      const bestAcc = [...accounts].sort((a, b) => b.summary.net_return_pct - a.summary.net_return_pct)[0] || null

      return {
        generated_at: new Date().toISOString(),
        active_trade_env: 'SIMULATE',
        combined: {
          holdings_count: allOpen.length,
          total_invested: combinedInvested,
          total_market_value: combinedMkt,
          cash_available: combinedCash,
          total_account_value: combinedMkt + combinedCash,
          unrealized_pnl: combinedUnrealized,
          unrealized_pnl_pct: combinedInvested > 0 ? (combinedUnrealized / combinedInvested) * 100 : 0,
          realized_pnl: combinedRealized,
          net_pnl: combinedNet,
          net_return_pct: combinedAlloc > 0 ? (combinedNet / combinedAlloc) * 100 : 0,
          best_account_id: bestAcc?.id || null,
          best_performer: sortedPct[0] || null,
          worst_performer: sortedPct.length > 0 ? sortedPct[sortedPct.length - 1] : null,
          top_gainer_dollar: allOpen.length > 0 ? [...allOpen].sort((a, b) => b.unrealized_pnl - a.unrealized_pnl)[0] : null,
          largest_position: allOpen.length > 0 ? [...allOpen].sort((a, b) => b.market_value - a.market_value)[0] : null,
        },
        accounts,
        recent_trades: (accum.entries || []).slice(0, 50),
      }
    }
  },
}
