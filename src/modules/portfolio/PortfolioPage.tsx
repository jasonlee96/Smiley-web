import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Wallet,
  RefreshCw,
  Search,
  ArrowUpDown,
  PieChart as PieChartIcon,
  BarChart3,
  Scale,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  ReferenceLine,
} from 'recharts'
import GlassCard from '../../components/GlassCard'
import Spinner from '../../components/Spinner'
import { usePortfolio } from '../../hooks/useTrading'
import type { PortfolioAccount, PortfolioHolding } from '../../types/trading'

type AccountFilter = 'ALL' | 'SIMULATE' | 'REAL'
type SortKey =
  | 'unrealized_pnl_pct'
  | 'unrealized_pnl'
  | 'market_value'
  | 'total_invested'
  | 'weight_pct'
  | 'day_change_pct'
  | 'symbol'

const ALLOC_COLORS: Record<string, string> = {
  stock: '#38bdf8',
  etf: '#a78bfa',
  crypto: '#f59e0b',
}

function fmtUsd(v: number | null | undefined, signed = false): string {
  if (v == null || !isFinite(v)) return '—'
  const abs = Math.abs(v)
  const formatted =
    abs >= 1000
      ? abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : abs.toFixed(2)
  if (signed) {
    const sign = v > 0 ? '+' : v < 0 ? '-' : ''
    return `${sign}$${formatted}`
  }
  return v < 0 ? `-$${formatted}` : `$${formatted}`
}

function fmtPrice(v: number | null | undefined): string {
  if (v == null || !isFinite(v)) return '—'
  if (v >= 1000) return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (v >= 1) return v.toFixed(2)
  if (v >= 0.01) return v.toFixed(4)
  return v.toFixed(6)
}

function fmtUnits(v: number): string {
  if (!isFinite(v)) return '0'
  if (v >= 100) return v.toLocaleString(undefined, { maximumFractionDigits: 2 })
  if (v >= 1) return v.toFixed(4).replace(/\.?0+$/, '')
  return v.toFixed(6).replace(/\.?0+$/, '')
}

function fmtPct(v: number | null | undefined, signed = true): string {
  if (v == null || !isFinite(v)) return '—'
  const sign = signed && v > 0 ? '+' : ''
  return `${sign}${v.toFixed(2)}%`
}

function pnlColor(v: number | null | undefined): string {
  if (v == null || v === 0) return 'var(--text-secondary)'
  return v > 0 ? '#34d399' : '#f87171'
}

function EnvBadge({ env }: { env: 'SIMULATE' | 'REAL' }) {
  const isReal = env === 'REAL'
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        fontFamily: 'IBM Plex Mono, monospace',
        padding: '2px 7px',
        borderRadius: 5,
        background: isReal ? 'rgba(245,158,11,0.16)' : 'rgba(56,189,248,0.14)',
        border: `1px solid ${isReal ? 'rgba(245,158,11,0.45)' : 'rgba(56,189,248,0.38)'}`,
        color: isReal ? '#fbbf24' : '#7dd3fc',
        whiteSpace: 'nowrap',
      }}
    >
      {isReal ? 'REAL' : 'SIMULATE'}
    </span>
  )
}

function AccountCard({
  account,
  isBest,
  selected,
  onSelect,
}: {
  account: PortfolioAccount
  isBest: boolean
  selected: boolean
  onSelect: () => void
}) {
  const s = account.summary
  const isReal = account.trade_env === 'REAL'
  const accent = isReal ? '#f59e0b' : '#38bdf8'

  return (
    <GlassCard
      onClick={onSelect}
      style={{
        padding: 18,
        cursor: 'pointer',
        border: selected ? `1px solid ${accent}` : '1px solid var(--border)',
        background: selected ? 'rgba(15, 23, 42, 0.9)' : undefined,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        transition: 'border-color 0.15s, transform 0.15s',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <EnvBadge env={account.trade_env} />
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16 }}>
            {account.label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isBest && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                background: 'rgba(16,185,129,0.16)',
                border: '1px solid rgba(16,185,129,0.4)',
                color: '#34d399',
              }}
            >
              <Trophy size={12} /> Best Performing
            </span>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
            {s.holdings_count} {s.holdings_count === 1 ? 'holding' : 'holdings'}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Account Value</div>
          <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace', marginTop: 2 }}>
            {fmtUsd(s.total_account_value)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Holdings Value</div>
          <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'IBM Plex Mono, monospace', marginTop: 2 }}>
            {fmtUsd(s.total_market_value)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
            Cost {fmtUsd(s.total_invested)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Cash Available</div>
          <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'IBM Plex Mono, monospace', marginTop: 2 }}>
            {fmtUsd(s.cash_available)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
            Alloc {fmtUsd(account.budget.allocated_budget)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Net P&amp;L</div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              fontFamily: 'IBM Plex Mono, monospace',
              color: pnlColor(s.net_pnl),
              marginTop: 2,
            }}
          >
            {fmtUsd(s.net_pnl, true)}
          </div>
          <div
            style={{
              fontSize: 11,
              fontFamily: 'IBM Plex Mono, monospace',
              color: pnlColor(s.net_return_pct),
            }}
          >
            {fmtPct(s.net_return_pct)}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          fontSize: 12,
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <span>
            <span style={{ color: 'var(--text-muted)' }}>Unrealized: </span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600, color: pnlColor(s.unrealized_pnl) }}>
              {fmtUsd(s.unrealized_pnl, true)} ({fmtPct(s.unrealized_pnl_pct)})
            </span>
          </span>
          <span>
            <span style={{ color: 'var(--text-muted)' }}>Realized: </span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600, color: pnlColor(s.realized_pnl) }}>
              {fmtUsd(s.realized_pnl, true)}
            </span>
          </span>
        </div>

        {account.leaders.best_performer && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Top:{' '}
            <span style={{ color: '#34d399', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>
              {account.leaders.best_performer.symbol} ({fmtPct(account.leaders.best_performer.unrealized_pnl_pct)})
            </span>
          </div>
        )}
      </div>

      {account.moomoo?.connected && account.moomoo.total_assets != null && (
        <div
          style={{
            fontSize: 11,
            color: '#94a3b8',
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.22)',
            borderRadius: 6,
            padding: '6px 10px',
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'IBM Plex Mono, monospace',
          }}
        >
          <span>Moomoo Live ({account.moomoo.acc_id || account.trade_env})</span>
          <span>
            Assets: {account.moomoo.currency} {fmtPrice(account.moomoo.total_assets)} · Cash: {account.moomoo.currency}{' '}
            {fmtPrice(account.moomoo.cash)}
          </span>
        </div>
      )}
    </GlassCard>
  )
}

function LeaderCard({
  title,
  icon,
  accent,
  holding,
  metricLabel,
  metricValue,
  subValue,
}: {
  title: string
  icon: React.ReactNode
  accent: string
  holding: PortfolioHolding | null
  metricLabel: string
  metricValue: string
  subValue: string
}) {
  return (
    <GlassCard style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </span>
        <span style={{ color: accent }}>{icon}</span>
      </div>
      {holding ? (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 800, fontSize: 17 }}>
              {holding.symbol}
            </span>
            <EnvBadge env={holding.trade_env} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {holding.name}
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{metricLabel}</div>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 16, color: accent }}>
              {metricValue}
            </div>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              {subValue}
            </div>
          </div>
        </>
      ) : (
        <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '12px 0' }}>No open holdings</div>
      )}
    </GlassCard>
  )
}

export default function PortfolioPage() {
  const { data, isLoading, isFetching, error, refetch } = usePortfolio()
  const [accountFilter, setAccountFilter] = useState<AccountFilter>('ALL')
  const [search, setSearch] = useState('')
  const [assetFilter, setAssetFilter] = useState<'all' | 'stock' | 'etf' | 'crypto'>('all')
  const [showClosed, setShowClosed] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('unrealized_pnl_pct')
  const [sortAsc, setSortAsc] = useState(false)

  const selectedAccount: PortfolioAccount | null = useMemo(() => {
    if (!data || accountFilter === 'ALL') return null
    return data.accounts.find((a) => a.id === accountFilter) || null
  }, [data, accountFilter])

  const scopeSummary = useMemo(() => {
    if (!data) return null
    if (selectedAccount) {
      return {
        ...selectedAccount.summary,
        best_performer: selectedAccount.leaders.best_performer,
        worst_performer: selectedAccount.leaders.worst_performer,
        top_gainer_dollar: selectedAccount.leaders.top_gainer_dollar,
        largest_position: selectedAccount.leaders.largest_position,
      }
    }
    return data.combined
  }, [data, selectedAccount])

  const allHoldingsInScope = useMemo(() => {
    if (!data) return []
    const list = selectedAccount
      ? selectedAccount.holdings
      : data.accounts.flatMap((a) => a.holdings)

    const totalMkt = list.reduce((s, h) => s + (h.total_units > 0 ? h.market_value : 0), 0)
    return list.map((h) => ({
      ...h,
      scope_weight_pct: totalMkt > 0 && h.total_units > 0 ? (h.market_value / totalMkt) * 100 : 0,
    }))
  }, [data, selectedAccount])

  const filteredHoldings = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = allHoldingsInScope.filter((h) => {
      if (!showClosed && h.total_units <= 0) return false
      if (assetFilter !== 'all' && h.asset_type !== assetFilter) return false
      if (q && !h.symbol.toLowerCase().includes(q) && !h.name.toLowerCase().includes(q)) return false
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortKey === 'symbol') {
        return sortAsc ? a.symbol.localeCompare(b.symbol) : b.symbol.localeCompare(a.symbol)
      }
      const va = sortKey === 'weight_pct' ? a.scope_weight_pct : (a[sortKey] ?? -Infinity)
      const vb = sortKey === 'weight_pct' ? b.scope_weight_pct : (b[sortKey] ?? -Infinity)
      return sortAsc ? Number(va) - Number(vb) : Number(vb) - Number(va)
    })
  }, [allHoldingsInScope, search, assetFilter, showClosed, sortKey, sortAsc])

  const chartData = useMemo(() => {
    return [...allHoldingsInScope]
      .filter((h) => h.total_units > 0)
      .sort((a, b) => b.unrealized_pnl_pct - a.unrealized_pnl_pct)
      .map((h) => ({
        name: accountFilter === 'ALL' ? `${h.symbol} (${h.trade_env === 'REAL' ? 'R' : 'S'})` : h.symbol,
        symbol: h.symbol,
        env: h.trade_env,
        pnlPct: Number(h.unrealized_pnl_pct.toFixed(2)),
        pnlUsd: Number(h.unrealized_pnl.toFixed(2)),
        marketValue: Number(h.market_value.toFixed(2)),
      }))
  }, [allHoldingsInScope, accountFilter])

  const allocationData = useMemo(() => {
    if (!data) return []
    const open = allHoldingsInScope.filter((h) => h.total_units > 0)
    const total = open.reduce((s, h) => s + h.market_value, 0)
    const map = new Map<string, { name: string; value: number; count: number }>()
    for (const h of open) {
      const cur = map.get(h.asset_type) || { name: h.asset_type.toUpperCase(), value: 0, count: 0 }
      cur.value += h.market_value
      cur.count += 1
      map.set(h.asset_type, cur)
    }
    return Array.from(map.entries()).map(([key, val]) => ({
      key,
      name: val.name,
      value: Number(val.value.toFixed(2)),
      count: val.count,
      pct: total > 0 ? (val.value / total) * 100 : 0,
      color: ALLOC_COLORS[key] || '#94a3b8',
    }))
  }, [data, allHoldingsInScope])

  const recentTrades = useMemo(() => {
    if (!data) return []
    if (accountFilter === 'ALL') return data.recent_trades
    return data.recent_trades.filter((t) => (t.trade_env || 'SIMULATE') === accountFilter)
  }, [data, accountFilter])

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortAsc(!sortAsc)
    else {
      setSortKey(key)
      setSortAsc(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spinner />
      </div>
    )
  }

  if (!data || !scopeSummary) {
    return (
      <GlassCard style={{ padding: 24 }}>
        <div style={{ color: '#f87171', fontSize: 14, fontWeight: 600 }}>
          Failed to load portfolio data.
        </div>
        {error && (
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 6, fontFamily: 'IBM Plex Mono, monospace' }}>
            {(error as any)?.response?.data?.error || (error as any)?.message || String(error)}
          </div>
        )}
      </GlassCard>
    )
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em' }}>
            Portfolio Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Holdings, valuations, and top performers across each trading account
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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
            <ExternalLink size={13} /> Trading Terminal
          </Link>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 8,
              border: '1px solid var(--border-active)',
              background: 'var(--accent-cyan-dim)',
              color: 'var(--accent-cyan)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
            {isFetching ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Account Switcher */}
      <div
        style={{
          display: 'flex',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 4,
          gap: 4,
          width: 'fit-content',
          flexWrap: 'wrap',
        }}
      >
        {(
          [
            { id: 'ALL', label: `All Accounts (${data.combined.holdings_count})` },
            ...data.accounts.map((a) => ({
              id: a.id,
              label: `${a.trade_env === 'REAL' ? 'Live Moomoo (REAL)' : 'Paper (SIMULATE)'} (${a.summary.holdings_count})`,
            })),
          ] as Array<{ id: AccountFilter; label: string }>
        ).map((tab) => {
          const active = accountFilter === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setAccountFilter(tab.id)}
              style={{
                padding: '6px 14px',
                borderRadius: 7,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'Inter, sans-serif',
                background: active ? 'var(--accent-cyan-dim)' : 'transparent',
                color: active ? 'var(--accent-cyan)' : 'var(--text-muted)',
                transition: 'all 0.15s',
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Per-Account Comparison Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
        {data.accounts.map((acc) => (
          <AccountCard
            key={acc.id}
            account={acc}
            isBest={data.combined.best_account_id === acc.id && acc.summary.net_pnl !== 0}
            selected={accountFilter === acc.id}
            onSelect={() => setAccountFilter(accountFilter === acc.id ? 'ALL' : acc.id)}
          />
        ))}
      </div>

      {/* Scope Summary KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <GlassCard style={{ padding: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Wallet size={12} /> Total Account Value
          </div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 800, fontSize: 20, marginTop: 4 }}>
            {fmtUsd(scopeSummary.total_account_value)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            {scopeSummary.holdings_count} open positions
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Holdings Market Value</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 20, marginTop: 4 }}>
            {fmtUsd(scopeSummary.total_market_value)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace', marginTop: 2 }}>
            Cost Basis: {fmtUsd(scopeSummary.total_invested)}
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Unrealized P&amp;L</div>
          <div
            style={{
              fontFamily: 'IBM Plex Mono, monospace',
              fontWeight: 700,
              fontSize: 20,
              color: pnlColor(scopeSummary.unrealized_pnl),
              marginTop: 4,
            }}
          >
            {fmtUsd(scopeSummary.unrealized_pnl, true)}
          </div>
          <div
            style={{
              fontSize: 11,
              fontFamily: 'IBM Plex Mono, monospace',
              color: pnlColor(scopeSummary.unrealized_pnl_pct),
              marginTop: 2,
            }}
          >
            {fmtPct(scopeSummary.unrealized_pnl_pct)} vs cost
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Realized P&amp;L</div>
          <div
            style={{
              fontFamily: 'IBM Plex Mono, monospace',
              fontWeight: 700,
              fontSize: 20,
              color: pnlColor(scopeSummary.realized_pnl),
              marginTop: 4,
            }}
          >
            {fmtUsd(scopeSummary.realized_pnl, true)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Closed / trimmed lots</div>
        </GlassCard>

        <GlassCard style={{ padding: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Net Return</div>
          <div
            style={{
              fontFamily: 'IBM Plex Mono, monospace',
              fontWeight: 700,
              fontSize: 20,
              color: pnlColor(scopeSummary.net_pnl),
              marginTop: 4,
            }}
          >
            {fmtUsd(scopeSummary.net_pnl, true)}
          </div>
          <div
            style={{
              fontSize: 11,
              fontFamily: 'IBM Plex Mono, monospace',
              color: pnlColor(scopeSummary.net_return_pct),
              marginTop: 2,
            }}
          >
            {fmtPct(scopeSummary.net_return_pct)} on budget
          </div>
        </GlassCard>
      </div>

      {/* Performance Leaders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <LeaderCard
          title="Best Performer (%)"
          icon={<Trophy size={15} />}
          accent="#34d399"
          holding={scopeSummary.best_performer}
          metricLabel="Unrealized Return"
          metricValue={scopeSummary.best_performer ? fmtPct(scopeSummary.best_performer.unrealized_pnl_pct) : '—'}
          subValue={
            scopeSummary.best_performer
              ? `${fmtUsd(scopeSummary.best_performer.unrealized_pnl, true)} · Avg ${fmtPrice(scopeSummary.best_performer.avg_cost)} → ${fmtPrice(scopeSummary.best_performer.current_price)}`
              : ''
          }
        />

        <LeaderCard
          title="Top Dollar Gainer"
          icon={<TrendingUp size={15} />}
          accent="#38bdf8"
          holding={scopeSummary.top_gainer_dollar}
          metricLabel="Unrealized Gain"
          metricValue={scopeSummary.top_gainer_dollar ? fmtUsd(scopeSummary.top_gainer_dollar.unrealized_pnl, true) : '—'}
          subValue={
            scopeSummary.top_gainer_dollar
              ? `${fmtPct(scopeSummary.top_gainer_dollar.unrealized_pnl_pct)} · Value ${fmtUsd(scopeSummary.top_gainer_dollar.market_value)}`
              : ''
          }
        />

        <LeaderCard
          title="Worst Performer (%)"
          icon={
            scopeSummary.worst_performer && scopeSummary.worst_performer.unrealized_pnl_pct < 0 ? (
              <TrendingDown size={15} />
            ) : (
              <AlertTriangle size={15} />
            )
          }
          accent={
            scopeSummary.worst_performer && scopeSummary.worst_performer.unrealized_pnl_pct < 0 ? '#f87171' : '#f59e0b'
          }
          holding={scopeSummary.worst_performer}
          metricLabel="Unrealized Return"
          metricValue={scopeSummary.worst_performer ? fmtPct(scopeSummary.worst_performer.unrealized_pnl_pct) : '—'}
          subValue={
            scopeSummary.worst_performer
              ? `${fmtUsd(scopeSummary.worst_performer.unrealized_pnl, true)} · Avg ${fmtPrice(scopeSummary.worst_performer.avg_cost)} → ${fmtPrice(scopeSummary.worst_performer.current_price)}`
              : ''
          }
        />

        <LeaderCard
          title="Largest Position"
          icon={<Scale size={15} />}
          accent="#a78bfa"
          holding={scopeSummary.largest_position}
          metricLabel="Market Value"
          metricValue={scopeSummary.largest_position ? fmtUsd(scopeSummary.largest_position.market_value) : '—'}
          subValue={
            scopeSummary.largest_position
              ? `${scopeSummary.total_market_value > 0 ? ((scopeSummary.largest_position.market_value / scopeSummary.total_market_value) * 100).toFixed(1) : '0.0'}% of portfolio · ${fmtUnits(scopeSummary.largest_position.total_units)} units`
              : ''
          }
        />
      </div>

      {/* Charts Row */}
      {chartData.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 14 }}>
          <GlassCard style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <BarChart3 size={16} color="var(--accent-cyan)" />
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
                Performance Ranking (% Return)
              </span>
            </div>
            <div style={{ width: '100%', height: Math.max(220, Math.min(360, chartData.length * 36)) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 24, left: 12, bottom: 4 }}>
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    stroke="#334155"
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tick={{ fill: '#e2e8f0', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    stroke="#334155"
                  />
                  <ReferenceLine x={0} stroke="#475569" strokeDasharray="3 3" />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 8,
                      fontSize: 12,
                      fontFamily: 'IBM Plex Mono, monospace',
                    }}
                    formatter={(val: number, _name: string, props: any) => [
                      `${val >= 0 ? '+' : ''}${val.toFixed(2)}% (${fmtUsd(props.payload.pnlUsd, true)})`,
                      'Return',
                    ]}
                  />
                  <Bar dataKey="pnlPct" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.pnlPct >= 0 ? '#34d399' : '#f87171'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <PieChartIcon size={16} color="#a78bfa" />
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
                Asset Allocation
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ width: 190, height: 190, flexShrink: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {allocationData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: 8,
                        fontSize: 12,
                        fontFamily: 'IBM Plex Mono, monospace',
                      }}
                      formatter={(val: number) => fmtUsd(val)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {allocationData.map((a) => (
                  <div
                    key={a.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 99, background: a.color }} />
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{a.name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({a.count})</span>
                    </div>
                    <div style={{ textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{a.pct.toFixed(1)}%</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{fmtUsd(a.value)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Holdings Table */}
      <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17 }}>
              Current Holdings
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Sorted by {sortKey.replace(/_/g, ' ')} ({sortAsc ? 'ascending' : 'descending'})
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={13}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter ticker..."
                style={{
                  padding: '6px 10px 6px 28px',
                  borderRadius: 7,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: 12,
                  width: 150,
                }}
              />
            </div>

            <select
              value={assetFilter}
              onChange={(e) => setAssetFilter(e.target.value as any)}
              style={{
                padding: '6px 10px',
                borderRadius: 7,
                border: '1px solid var(--border)',
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                fontSize: 12,
              }}
            >
              <option value="all">All Types</option>
              <option value="stock">Stocks</option>
              <option value="etf">ETFs</option>
              <option value="crypto">Crypto</option>
            </select>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '5px 10px',
                borderRadius: 7,
                border: '1px solid var(--border)',
                background: 'var(--bg-elevated)',
              }}
            >
              <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />
              Show closed
            </label>
          </div>
        </div>

        {filteredHoldings.length === 0 ? (
          <div
            style={{
              padding: 28,
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: 13,
              background: 'var(--bg-elevated)',
              borderRadius: 8,
              border: '1px dashed var(--border)',
            }}
          >
            No holdings match the current filter.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 8px', cursor: 'pointer' }} onClick={() => handleSort('symbol')}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Ticker <ArrowUpDown size={11} />
                    </span>
                  </th>
                  <th style={{ padding: '8px 8px' }}>Account</th>
                  <th style={{ padding: '8px 8px' }}>Type</th>
                  <th style={{ padding: '8px 8px', textAlign: 'right' }}>Units</th>
                  <th style={{ padding: '8px 8px', textAlign: 'right' }}>Avg Cost</th>
                  <th style={{ padding: '8px 8px', textAlign: 'right' }}>Live Price</th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('day_change_pct')}>
                    Day %
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('total_invested')}>
                    Cost Basis
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('market_value')}>
                    Mkt Value
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('weight_pct')}>
                    Weight
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('unrealized_pnl')}>
                    Unrealized $
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSort('unrealized_pnl_pct')}>
                    Return %
                  </th>
                  <th style={{ padding: '8px 8px', textAlign: 'right' }}>Realized $</th>
                </tr>
              </thead>
              <tbody>
                {filteredHoldings.map((h) => (
                  <tr key={`${h.trade_env}-${h.symbol}`} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <td style={{ padding: '9px 8px' }}>
                      <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {h.symbol}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.name}
                      </div>
                    </td>
                    <td style={{ padding: '9px 8px' }}>
                      <EnvBadge env={h.trade_env} />
                    </td>
                    <td style={{ padding: '9px 8px', textTransform: 'uppercase', fontSize: 11, color: 'var(--text-muted)' }}>
                      {h.asset_type}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      {fmtUnits(h.total_units)}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-secondary)' }}>
                      {h.currency} {fmtPrice(h.avg_cost)}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      {h.currency} {fmtPrice(h.current_price)}
                    </td>
                    <td
                      style={{
                        padding: '9px 8px',
                        textAlign: 'right',
                        fontFamily: 'IBM Plex Mono, monospace',
                        color: pnlColor(h.day_change_pct),
                      }}
                    >
                      {fmtPct(h.day_change_pct)}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-secondary)' }}>
                      {fmtUsd(h.total_invested)}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}>
                      {fmtUsd(h.market_value)}
                    </td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-secondary)' }}>
                      {h.scope_weight_pct.toFixed(1)}%
                    </td>
                    <td
                      style={{
                        padding: '9px 8px',
                        textAlign: 'right',
                        fontFamily: 'IBM Plex Mono, monospace',
                        fontWeight: 600,
                        color: pnlColor(h.unrealized_pnl),
                      }}
                    >
                      {fmtUsd(h.unrealized_pnl, true)}
                    </td>
                    <td
                      style={{
                        padding: '9px 8px',
                        textAlign: 'right',
                        fontFamily: 'IBM Plex Mono, monospace',
                        fontWeight: 700,
                        color: pnlColor(h.unrealized_pnl_pct),
                      }}
                    >
                      {fmtPct(h.unrealized_pnl_pct)}
                    </td>
                    <td
                      style={{
                        padding: '9px 8px',
                        textAlign: 'right',
                        fontFamily: 'IBM Plex Mono, monospace',
                        color: pnlColor(h.realized_pnl),
                      }}
                    >
                      {fmtUsd(h.realized_pnl, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Recent Trades */}
      {recentTrades.length > 0 && (
        <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17 }}>
            Recent Account Activity
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', textAlign: 'left' }}>
                  <th style={{ padding: '6px 8px' }}>Date</th>
                  <th style={{ padding: '6px 8px' }}>Account</th>
                  <th style={{ padding: '6px 8px' }}>Side</th>
                  <th style={{ padding: '6px 8px' }}>Symbol</th>
                  <th style={{ padding: '6px 8px', textAlign: 'right' }}>Units</th>
                  <th style={{ padding: '6px 8px', textAlign: 'right' }}>Price</th>
                  <th style={{ padding: '6px 8px', textAlign: 'right' }}>Total</th>
                  <th style={{ padding: '6px 8px', textAlign: 'right' }}>Realized P&amp;L</th>
                </tr>
              </thead>
              <tbody>
                {recentTrades.slice(0, 15).map((t) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '7px 8px', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-muted)' }}>
                      {t.bought_at}
                    </td>
                    <td style={{ padding: '7px 8px' }}>
                      <EnvBadge env={(t.trade_env || 'SIMULATE') as 'SIMULATE' | 'REAL'} />
                    </td>
                    <td style={{ padding: '7px 8px' }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 4,
                          fontFamily: 'IBM Plex Mono, monospace',
                          background: t.side === 'SELL' ? 'rgba(239,68,68,0.16)' : 'rgba(16,185,129,0.16)',
                          color: t.side === 'SELL' ? '#f87171' : '#34d399',
                        }}
                      >
                        {t.side || 'BUY'}
                      </span>
                    </td>
                    <td style={{ padding: '7px 8px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>
                      {t.symbol}
                    </td>
                    <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      {fmtUnits(t.units)}
                    </td>
                    <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      {t.currency} {fmtPrice(t.price_per_unit)}
                    </td>
                    <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                      {fmtUsd(t.total_amount)}
                    </td>
                    <td
                      style={{
                        padding: '7px 8px',
                        textAlign: 'right',
                        fontFamily: 'IBM Plex Mono, monospace',
                        color: pnlColor(t.realized_pnl),
                      }}
                    >
                      {t.realized_pnl != null ? fmtUsd(t.realized_pnl, true) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  )
}
