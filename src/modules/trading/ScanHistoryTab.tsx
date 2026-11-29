import { useState } from 'react'
import { useBotProposalReview, useTradingScanHistory } from '../../hooks/useTrading'

function fmtPrice(p: number | null | undefined): string {
  if (p == null || !isFinite(p)) return '—'
  if (p >= 100) return p.toFixed(2)
  if (p >= 1) return p.toFixed(2)
  if (p >= 0.01) return p.toFixed(4)
  return p.toFixed(6)
}

export default function ScanHistoryTab() {
  const [tradeEnv, setTradeEnv] = useState<'ALL' | 'SIMULATE' | 'REAL'>('ALL')
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'pass' | 'fail'>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | 'watchlist' | 'discovery'>('all')
  const [limit, setLimit] = useState<number>(20)

  const queryEnv = tradeEnv === 'ALL' ? undefined : tradeEnv
  const queryOutcome = outcomeFilter === 'all' ? undefined : outcomeFilter
  const querySource = sourceFilter === 'all' ? undefined : sourceFilter
  const { data, isLoading, isFetching, refetch } = useTradingScanHistory(
    queryEnv,
    limit,
    queryOutcome,
    querySource,
  )
  const botReviewMutation = useBotProposalReview()

  const logs = data?.logs || []
  const filteredLogs = logs.filter((l) => {
    if (outcomeFilter !== 'all' && l.outcome !== outcomeFilter) return false
    if (sourceFilter !== 'all' && l.source !== sourceFilter) return false
    return true
  })

  const latestRunId = logs[0]?.scan_run_id
  const latestRunLogs = latestRunId ? logs.filter((l) => l.scan_run_id === latestRunId) : []
  const latestPassCount = latestRunLogs.filter((l) => l.outcome === 'pass').length
  const latestFailCount = latestRunLogs.filter((l) => l.outcome === 'fail').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header & Controls */}
      <div
        style={{
          padding: '1rem 1.2rem',
          borderRadius: '0.85rem',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.78))',
          border: '1px solid #1e293b',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc' }}>
              🔍 Bot Scan History &amp; Condition Checks
            </h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.76rem', color: '#94a3b8' }}>
              Shows the most recent {limit} evaluations across Watchlist and New Market Discovery, with exact pass/fail gates.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid #334155',
                background: '#0f172a',
                color: '#cbd5e1',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isFetching ? 'Refreshing…' : '↻ Refresh'}
            </button>

            <button
              type="button"
              onClick={() => botReviewMutation.mutate(undefined)}
              disabled={botReviewMutation.isPending}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                background: 'rgba(2, 132, 199, 0.18)',
                color: '#38bdf8',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {botReviewMutation.isPending ? '🤖 Running Scan…' : '🤖 Run Bot Scan Now'}
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.6rem',
            paddingTop: '0.55rem',
            borderTop: '1px solid #1e293b',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Env Filter */}
            <div
              style={{
                display: 'inline-flex',
                background: '#090d16',
                padding: '0.18rem',
                borderRadius: '0.45rem',
                border: '1px solid #1e293b',
              }}
            >
              {(['ALL', 'SIMULATE', 'REAL'] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setTradeEnv(env)}
                  style={{
                    padding: '0.24rem 0.55rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    borderRadius: '0.32rem',
                    border: 'none',
                    cursor: 'pointer',
                    background:
                      tradeEnv === env
                        ? env === 'REAL'
                          ? 'rgba(245, 158, 11, 0.22)'
                          : env === 'SIMULATE'
                            ? 'rgba(56, 189, 248, 0.18)'
                            : '#1e293b'
                        : 'transparent',
                    color:
                      tradeEnv === env
                        ? env === 'REAL'
                          ? '#fbbf24'
                          : env === 'SIMULATE'
                            ? '#38bdf8'
                            : '#f8fafc'
                        : '#64748b',
                  }}
                >
                  {env === 'ALL' ? 'All Wallets' : env === 'SIMULATE' ? '🧪 SIMULATE' : '💵 REAL'}
                </button>
              ))}
            </div>

            {/* Outcome Filter */}
            <div
              style={{
                display: 'inline-flex',
                background: '#090d16',
                padding: '0.18rem',
                borderRadius: '0.45rem',
                border: '1px solid #1e293b',
              }}
            >
              {(['all', 'pass', 'fail'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setOutcomeFilter(f)}
                  style={{
                    padding: '0.24rem 0.55rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    borderRadius: '0.32rem',
                    border: 'none',
                    cursor: 'pointer',
                    background: outcomeFilter === f ? '#1e293b' : 'transparent',
                    color:
                      outcomeFilter === f
                        ? f === 'pass'
                          ? '#34d399'
                          : f === 'fail'
                            ? '#fb7185'
                            : '#f8fafc'
                        : '#64748b',
                  }}
                >
                  {f === 'all' ? 'All Outcomes' : f === 'pass' ? '✅ Passed' : '✕ Failed'}
                </button>
              ))}
            </div>

            {/* Source Filter */}
            <div
              style={{
                display: 'inline-flex',
                background: '#090d16',
                padding: '0.18rem',
                borderRadius: '0.45rem',
                border: '1px solid #1e293b',
              }}
            >
              {(['all', 'watchlist', 'discovery'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSourceFilter(s)}
                  style={{
                    padding: '0.24rem 0.55rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    borderRadius: '0.32rem',
                    border: 'none',
                    cursor: 'pointer',
                    background: sourceFilter === s ? '#1e293b' : 'transparent',
                    color: sourceFilter === s ? '#e2e8f0' : '#64748b',
                  }}
                >
                  {s === 'all' ? 'All Sources' : s === 'watchlist' ? 'Watchlist' : 'Discovery'}
                </button>
              ))}
            </div>
          </div>

          {latestRunId && (
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <span>
                Latest Run:{' '}
                <strong style={{ color: '#e2e8f0', fontFamily: 'monospace' }}>
                  {new Date(latestRunId).toLocaleString()}
                </strong>
              </span>
              <span style={{ color: '#34d399', fontWeight: 700 }}>✅ {latestPassCount}</span>
              <span style={{ color: '#fb7185', fontWeight: 700 }}>✕ {latestFailCount}</span>
            </div>
          )}
        </div>
      </div>

      {/* Scan History List */}
      {isLoading ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>
          Loading scan history…
        </div>
      ) : filteredLogs.length === 0 ? (
        <div
          style={{
            padding: '1.25rem',
            background: '#090d16',
            borderRadius: '0.75rem',
            border: '1px dashed #334155',
            color: '#94a3b8',
            fontSize: '0.8rem',
            textAlign: 'center',
          }}
        >
          No scan records found for the current filters. Click <strong>&ldquo;🤖 Run Bot Scan Now&rdquo;</strong> to evaluate all
          watchlist and discovery candidates and log every condition check.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredLogs.map((log) => {
            const isPass = log.outcome === 'pass'
            return (
              <div
                key={log.id}
                style={{
                  padding: '0.7rem 0.9rem',
                  borderRadius: '0.6rem',
                  background: '#090d16',
                  border: isPass ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid #1e293b',
                  fontSize: '0.76rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 800,
                        padding: '0.12rem 0.45rem',
                        borderRadius: '0.28rem',
                        background: isPass ? 'rgba(16, 185, 129, 0.18)' : 'rgba(244, 63, 94, 0.14)',
                        color: isPass ? '#34d399' : '#fb7185',
                      }}
                    >
                      {isPass ? '✅ PASS (STAGED)' : '✕ FAIL'}
                    </span>

                    <span
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 800,
                        padding: '0.1rem 0.4rem',
                        borderRadius: '0.28rem',
                        background: log.trade_env === 'REAL' ? 'rgba(245, 158, 11, 0.16)' : 'rgba(56, 189, 248, 0.14)',
                        color: log.trade_env === 'REAL' ? '#fbbf24' : '#38bdf8',
                      }}
                    >
                      {log.trade_env}
                    </span>

                    <span
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        padding: '0.1rem 0.4rem',
                        borderRadius: '0.28rem',
                        background: log.source === 'discovery' ? 'rgba(168, 85, 247, 0.16)' : 'rgba(148, 163, 184, 0.14)',
                        color: log.source === 'discovery' ? '#c084fc' : '#cbd5e1',
                      }}
                    >
                      {log.source === 'discovery' ? 'Discovery' : 'Watchlist'}
                    </span>

                    <strong style={{ color: '#f8fafc', fontSize: '0.84rem' }}>{log.symbol}</strong>
                    <span style={{ color: '#64748b', fontSize: '0.7rem' }}>{log.market}</span>
                    {log.price != null && (
                      <span style={{ color: '#cbd5e1', fontFamily: 'monospace' }}>${fmtPrice(log.price)}</span>
                    )}
                    {log.macro_regime && (
                      <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>· {log.macro_regime}</span>
                    )}
                  </div>

                  <span style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'monospace' }}>
                    {new Date(log.created_at).toLocaleString([], {
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {log.conditions && log.conditions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem' }}>
                    {log.conditions.map((c, idx) => (
                      <span
                        key={`${log.id}-${c.gate}-${idx}`}
                        style={{
                          fontSize: '0.67rem',
                          fontFamily: 'monospace',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '0.3rem',
                          background: c.pass ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.14)',
                          border: c.pass ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(244, 63, 94, 0.35)',
                          color: c.pass ? '#6ee7b7' : '#fda4af',
                        }}
                      >
                        {c.pass ? '✓' : '✕'} {c.gate}: {c.detail}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>{log.reason}</div>
              </div>
            )
          })}

          {logs.length >= limit && limit < 400 && (
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.35rem' }}>
              <button
                type="button"
                onClick={() => setLimit((prev) => Math.min(400, prev + 20))}
                disabled={isFetching}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#cbd5e1',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {isFetching ? 'Loading…' : `Load 20 More (Showing ${logs.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
