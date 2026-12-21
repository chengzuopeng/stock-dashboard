import { useEffect, useState } from 'react';
import { getMarketStatus, getTradingCalendar } from '@/services/sdk';

export type MarketStatusKey = 'open' | 'lunch_break' | 'pre_market' | 'after_hours' | 'closed' | 'holiday';

export interface MarketStatusInfo {
  status: MarketStatusKey;
  label: string;
}

const STATUS_LABELS: Record<MarketStatusKey, string> = {
  open: '交易中',
  lunch_break: '午间休市',
  pre_market: '盘前',
  after_hours: '已收盘',
  closed: '休市',
  holiday: '休市',
};

function formatShanghaiDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

function computeStatus(tradingDays: Set<string> | null, now: Date): MarketStatusKey {
  if (tradingDays && !tradingDays.has(formatShanghaiDate(now))) {
    return 'holiday';
  }
  return getMarketStatus(now);
}

export function useMarketStatus(): MarketStatusInfo {
  const [status, setStatus] = useState<MarketStatusKey>(() =>
    computeStatus(null, new Date())
  );

  useEffect(() => {
    let cancelled = false;
    let tradingDays: Set<string> | null = null;

    const update = () => {
      if (!cancelled) {
        setStatus(computeStatus(tradingDays, new Date()));
      }
    };

    getTradingCalendar()
      .then((days) => {
        tradingDays = new Set(days);
        update();
      })
      .catch((error) => {
        console.error('Fetch trading calendar error:', error);
      });

    const timer = window.setInterval(update, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return { status, label: STATUS_LABELS[status] };
}
