import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tradingApi } from '../api/trading'
import type { AssetType, Timeframe } from '../types/trading'

export function useTradingWatchlist() {
  return useQuery({
    queryKey: ['trading', 'watchlist'],
    queryFn: tradingApi.getWatchlist,
  })
}

export function useTradingSnapshot(symbol: string | null, timeframe?: Timeframe, assetType?: AssetType) {
  return useQuery({
    queryKey: ['trading', 'snapshot', symbol, timeframe],
    queryFn: () => tradingApi.getSnapshots(symbol!, { timeframe, asset_type: assetType }),
    enabled: Boolean(symbol),
  })
}

export function useFetchTicker() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.fetchTicker,
    onSuccess: (snapshot) => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'snapshot', snapshot.symbol] })
    },
  })
}

export function useAnalyzeTicker() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.analyzeTicker,
    onSuccess: (snapshot) => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'snapshot', snapshot.symbol] })
    },
  })
}

export function useAddWatchlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.addToWatchlist,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
      qc.invalidateQueries({ queryKey: ['trading', 'market-discovery'] })
    },
  })
}

export function useRemoveWatchlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.removeFromWatchlist,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
    },
  })
}

export function useRefreshWatchlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.refreshWatchlist,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'snapshot'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
      qc.invalidateQueries({ queryKey: ['trading', 'accumulations'] })
    },
  })
}

export function useUpdateWatchlistItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof tradingApi.updateWatchlistItem>[1] }) =>
      tradingApi.updateWatchlistItem(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
    },
  })
}

export function useTradingAlerts(limit = 40) {
  return useQuery({
    queryKey: ['trading', 'alerts', limit],
    queryFn: () => tradingApi.getAlerts(limit),
    refetchInterval: 60000,
  })
}

export function useMarkTradingAlertsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.markAlertsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'alerts'] })
    },
  })
}

export function useTradingSettings() {
  return useQuery({
    queryKey: ['trading', 'settings'],
    queryFn: tradingApi.getSettings,
  })
}

export function useSaveTradingSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.saveSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'settings'] })
    },
  })
}

export function useTestTradingSlack() {
  return useMutation({
    mutationFn: tradingApi.testSlack,
  })
}

export function useRunTradingMonitor() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.runMonitorNow,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'watchlist'] })
      qc.invalidateQueries({ queryKey: ['trading', 'alerts'] })
      qc.invalidateQueries({ queryKey: ['trading', 'snapshot'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
    },
  })
}

export function useDcaRanking() {
  return useQuery({
    queryKey: ['trading', 'dca-ranking'],
    queryFn: tradingApi.getDcaRanking,
  })
}

export function useAccumulations() {
  return useQuery({
    queryKey: ['trading', 'accumulations'],
    queryFn: tradingApi.getAccumulations,
  })
}

export function useAddAccumulation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.addAccumulation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'accumulations'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
    },
  })
}

export function useDeleteAccumulation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.deleteAccumulation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'accumulations'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
    },
  })
}

export function useTradingProposals() {
  return useQuery({
    queryKey: ['trading', 'proposals'],
    queryFn: tradingApi.getProposals,
    refetchInterval: 45000,
  })
}

export function useTradingScanHistory(
  tradeEnv?: 'SIMULATE' | 'REAL',
  limit = 20,
  outcome?: 'pass' | 'fail',
  source?: 'watchlist' | 'discovery',
) {
  return useQuery({
    queryKey: ['trading', 'scan-history', tradeEnv, limit, outcome, source],
    queryFn: () => tradingApi.getScanHistory(tradeEnv, limit, outcome, source),
    refetchInterval: 45000,
  })
}

export function useCreateProposal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.createProposal,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
      qc.invalidateQueries({ queryKey: ['trading', 'bot-wallet'] })
    },
  })
}

export function useBotProposalReview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.runBotProposalReview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
      qc.invalidateQueries({ queryKey: ['trading', 'scan-history'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
      qc.invalidateQueries({ queryKey: ['trading', 'bot-wallet'] })
      qc.invalidateQueries({ queryKey: ['trading', 'rl-status'] })
    },
  })
}

export function useApproveProposal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload?: Parameters<typeof tradingApi.approveProposal>[1]
    }) => tradingApi.approveProposal(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
      qc.invalidateQueries({ queryKey: ['trading', 'accumulations'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
      qc.invalidateQueries({ queryKey: ['trading', 'bot-wallet'] })
    },
  })
}

export function useRejectProposal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.rejectProposal,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
      qc.invalidateQueries({ queryKey: ['trading', 'bot-wallet'] })
    },
  })
}

export function useBotWallet(trdEnv?: 'SIMULATE' | 'REAL') {
  return useQuery({
    queryKey: ['trading', 'bot-wallet', trdEnv],
    queryFn: () => tradingApi.getBotWallet(trdEnv),
    refetchInterval: 45000,
  })
}

export function useUpdateBotWallet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.updateBotWallet,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'bot-wallet'] })
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
    },
  })
}

export function useMarketDiscovery() {
  return useQuery({
    queryKey: ['trading', 'market-discovery'],
    queryFn: () => tradingApi.getMarketDiscovery(false),
  })
}

export function useRefreshMarketDiscovery() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => tradingApi.getMarketDiscovery(true),
    onSuccess: (data) => {
      qc.setQueryData(['trading', 'market-discovery'], data)
    },
  })
}

export function useRlStatus() {
  return useQuery({
    queryKey: ['trading', 'rl-status'],
    queryFn: tradingApi.getRlStatus,
    refetchInterval: 120000,
  })
}

export function useUpdatePhaseConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tradingApi.updatePhaseConfig,
    onSuccess: (res) => {
      if (res?.onboarding_config) {
        qc.setQueryData(['trading', 'rl-status'], (prev: any) =>
          prev ? { ...prev, onboarding_config: res.onboarding_config } : prev,
        )
      }
      qc.invalidateQueries({ queryKey: ['trading', 'rl-status'] })
      qc.invalidateQueries({ queryKey: ['trading', 'settings'] })
      qc.invalidateQueries({ queryKey: ['trading', 'dca-ranking'] })
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
    },
  })
}

export function useRefreshNewsBatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => tradingApi.refreshNewsBatch(),
    onSuccess: (res: any) => {
      if (res?.news_feed) {
        qc.setQueryData(['trading', 'rl-status'], (prev: any) =>
          prev ? { ...prev, news_feed: res.news_feed } : prev,
        )
      }
      qc.invalidateQueries({ queryKey: ['trading', 'rl-status'] })
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
    },
  })
}

export function useTriggerRlTune() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => tradingApi.triggerRlTune(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trading', 'rl-status'] })
      qc.invalidateQueries({ queryKey: ['trading', 'proposals'] })
    },
  })
}

export function useDividendCalendar(trdEnv: 'ALL' | 'SIMULATE' | 'REAL' = 'ALL', simInvest = 1000) {
  return useQuery({
    queryKey: ['trading', 'dividend-calendar', trdEnv, simInvest],
    queryFn: () => tradingApi.getDividendCalendar(trdEnv, simInvest),
    staleTime: 5 * 60 * 1000,
  })
}

export function usePortfolio() {
  return useQuery({
    queryKey: ['trading', 'portfolio'],
    queryFn: () => tradingApi.getPortfolio(),
    staleTime: 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  })
}
