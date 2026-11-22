import { useState, useEffect, useCallback } from 'react'
import { CheckCircle2, AlertTriangle, RefreshCw, Send } from 'lucide-react'
import GlassCard from '../../components/GlassCard'
import Spinner from '../../components/Spinner'
import { tradingApi } from '../../api/trading'
import type { TradingReconciliationReport, ReconciliationEnv } from '../../types/trading'

function fmtSignedUsd(val: number | null | undefined): string {
  if (val == null || !isFinite(val)) return '—'
  const sign = val > 0 ? '+' : val < 0 ? '-' : ''
  return `${sign}$${Math.abs(val).toFixed(2)}`
}

function pnlColor(val: number | null | undefined): string {
  if (val == null || val === 0) return 'var(--text-secondary)'
  return val > 0 ? '#34d399' : '#f87171'
}

function EnvSection({ env }: { env: ReconciliationEnv }) {
  return (
    <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
          {env.tradeEnv} Environment
        </span>
        <span
          style={{
            fontFamily: 'IBM Plex Mono, monospace',
            fontWeight: 700,
            fontSize: 13,
            color: pnlColor(env.netPnl),
          }}
        >
          Net P&amp;L: {fmtSignedUsd(env.netPnl)}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 10,
        }}
      >
        <div style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Allocated Budget</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 14 }}>
            ${env.budget.allocated_budget.toFixed(2)}
          </div>
        </div>
        <div style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Available Balance</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 14 }}>
            ${env.budget.available_bot_balance.toFixed(2)}
          </div>
        </div>
        <div style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Realized P&amp;L</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 14, color: pnlColor(env.realizedPnl) }}>
            {fmtSignedUsd(env.realizedPnl)}
          </div>
        </div>
        <div style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Unrealized P&amp;L</div>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: 14, color: pnlColor(env.unrealizedPnl) }}>
            {fmtSignedUsd(env.unrealizedPnl)}
          </div>
        </div>
      </div>

      {env.openPositions.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '6px 8px' }}>Symbol</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Units</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Avg Cost</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Cost Basis</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Last Price</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Mkt Value</th>
                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Unrealized</th>
              </tr>
            </thead>
            <tbody>
              {env.openPositions.map((pos) => (
                <tr key={pos.symbol} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '7px 8px', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>
                    {pos.symbol}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                    {pos.units}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                    ${pos.avgCost.toFixed(2)}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                    ${pos.costBasis.toFixed(2)}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                    {pos.lastPrice != null ? `$${pos.lastPrice.toFixed(2)}` : '—'}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontFamily: 'IBM Plex Mono, monospace' }}>
                    {pos.marketValue != null ? `$${pos.marketValue.toFixed(2)}` : '—'}
                  </td>
                  <td
                    style={{
                      padding: '7px 8px',
                      textAlign: 'right',
                      fontFamily: 'IBM Plex Mono, monospace',
                      fontWeight: 600,
                      color: pnlColor(pos.unrealizedPnl),
                    }}
                  >
                    {fmtSignedUsd(pos.unrealizedPnl)}
                    {pos.unrealizedPct != null ? ` (${pos.unrealizedPct >= 0 ? '+' : ''}${pos.unrealizedPct.toFixed(2)}%)` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No open positions in {env.tradeEnv}.</div>
      )}
    </GlassCard>
  )
}

export default function ReconciliationTab() {
  const [report, setReport] = useState<TradingReconciliationReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [pushing, setPushing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (sendPush = false) => {
    try {
      if (sendPush) setPushing(true)
      else setLoading(true)
      setError(null)
      const data = await tradingApi.getReconciliation(sendPush)
      setReport(data)
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Failed to load reconciliation')
    } finally {
      setLoading(false)
      setPushing(false)
    }
  }, [])

  useEffect(() => {
    load(false)
  }, [load])

  if (loading && !report) {
    return (
      <GlassCard style={{ padding: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Spinner size={18} />
        <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Running trading reconciliation...</span>
      </GlassCard>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && (
        <GlassCard style={{ padding: 14, borderColor: 'rgba(239,68,68,0.4)', color: '#f87171', fontSize: 13 }}>
          {error}
        </GlassCard>
      )}

      {report && (
        <>
          <GlassCard
            style={{
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              borderColor: report.allInPlan ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.5)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {report.allInPlan ? (
                <CheckCircle2 size={20} color="#34d399" />
              ) : (
                <AlertTriangle size={20} color="#f59e0b" />
              )}
              <div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
                  {report.allInPlan ? 'All Trading Systems In-Plan' : `Reconciliation Warnings (${report.warnings.length})`}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Checked at {new Date(report.ranAt).toLocaleString()}
                  {report.warnings.length > 0 ? ` · ${report.warnings.join(' · ')}` : ''}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-ghost" onClick={() => load(false)} disabled={loading || pushing} style={{ fontSize: 12, padding: '7px 12px' }}>
                {loading ? <Spinner size={13} /> : <RefreshCw size={13} />}
                <span>Refresh</span>
              </button>
              <button className="btn-ghost" onClick={() => load(true)} disabled={loading || pushing} style={{ fontSize: 12, padding: '7px 12px' }}>
                {pushing ? <Spinner size={13} /> : <Send size={13} />}
                <span>Run &amp; Push</span>
              </button>
            </div>
          </GlassCard>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14 }}>Plan &amp; RL Status</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                <div>Monitor: <strong>{report.planStatus.monitorEnabled ? 'ON' : 'OFF'}</strong></div>
                <div>Unlogged Exec: <strong>{report.planStatus.unloggedExecutedOrders}</strong></div>
                <div>Phase 1 (SIM/REAL): <strong>{report.planStatus.phase1SimulateEnabled ? 'ON' : 'OFF'} / {report.planStatus.phase1RealEnabled ? 'ON' : 'OFF'}</strong></div>
                <div>Phase 2 (SIM/REAL): <strong>{report.planStatus.phase2SimulateEnabled ? 'ON' : 'OFF'} / {report.planStatus.phase2RealEnabled ? 'ON' : 'OFF'}</strong></div>
                <div>RL Episodes: <strong>{report.planStatus.rlEpisodesTrained} ({report.planStatus.rlWinEpisodes}W / {report.planStatus.rlLossEpisodes}L)</strong></div>
                <div>News Cached: <strong>{report.planStatus.newsCachedCount}</strong></div>
              </div>
            </GlassCard>

            <GlassCard style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14 }}>Watchlist Health</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                <div>Total Symbols: <strong>{report.watchlist.total}</strong></div>
                <div>Alerts Enabled: <strong>{report.watchlist.alertsEnabledCount}</strong></div>
                <div>Fresh Snapshots: <strong>{report.watchlist.freshSnapshotsCount}/{report.watchlist.total}</strong></div>
                <div>Pending Approvals: <strong>{report.planStatus.pendingApprovalsCount}</strong></div>
              </div>
              {report.watchlist.unwatchedOpenHoldings.length > 0 && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Open holdings not on watchlist: <strong>{report.watchlist.unwatchedOpenHoldings.join(', ')}</strong>
                </div>
              )}
            </GlassCard>
          </div>

          <EnvSection env={report.environments.SIMULATE} />
          <EnvSection env={report.environments.REAL} />
        </>
      )}
    </div>
  )
}
