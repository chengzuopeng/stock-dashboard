import { useCallback, useMemo } from 'react';
import type { FullQuote } from 'stock-sdk';
import { usePolling } from './usePolling';
import { useWatchlistState } from './useWatchlist';
import { useAppSettings } from '@/contexts';
import { useToast } from '@/components/common/useToast';
import { getAllQuotesByCodes } from '@/services/sdk';
import { formatAlertRule, selectTriggeredAlerts } from '@/services/alerts';
import { watchlistActions, watchlistStore } from '@/services/watchlistStore';
import { normalizeStockCode } from '@/utils/format';

const MAX_ALERT_TOASTS = 2;

export function useAlertWatcher(): void {
  const { alerts } = useWatchlistState();
  const { getRefreshInterval } = useAppSettings();
  const toast = useToast();

  const alertCodesKey = useMemo(() => {
    const codes = new Set<string>();
    alerts.forEach((rule) => {
      if (!rule.enabled) return;
      const normalized = normalizeStockCode(rule.code);
      if (normalized) {
        codes.add(normalized);
      }
    });
    return Array.from(codes).sort().join(',');
  }, [alerts]);

  const checkAlerts = useCallback(async () => {
    if (!alertCodesKey) return;
    const codes = alertCodesKey.split(',');
    const data = await getAllQuotesByCodes(codes);
    const quotes = new Map<string, FullQuote>();
    data.forEach((q) => {
      if (q?.code) {
        quotes.set(normalizeStockCode(q.code), q);
      }
    });

    const now = Date.now();
    const triggered = selectTriggeredAlerts(watchlistStore.getSnapshot().alerts, quotes, now);
    if (triggered.length === 0) return;

    watchlistActions.markAlertsTriggered(
      triggered.map((rule) => rule.id),
      now
    );

    triggered.slice(0, MAX_ALERT_TOASTS).forEach((rule) => {
      toast.info(`${rule.name} 触发告警: ${formatAlertRule(rule)}`);
    });
    if (triggered.length > MAX_ALERT_TOASTS) {
      toast.info(`另有 ${triggered.length - MAX_ALERT_TOASTS} 条告警触发，详见告警面板`);
    }
  }, [alertCodesKey, toast]);

  usePolling(checkAlerts, {
    interval: getRefreshInterval('list'),
    enabled: alertCodesKey.length > 0,
    immediate: true,
    refreshKey: alertCodesKey,
  });
}
