import type { FullQuote } from 'stock-sdk';
import type { AlertRule } from '@/types';
import { normalizeStockCode } from '@/utils/format';

export function matchesAlertRule(rule: AlertRule, quote: FullQuote): boolean {
  // SDK 对空行情字段一律填 0，price=0 的行触发的告警全是误报（停牌/退市/脏数据）
  if (!quote.price) {
    return false;
  }
  switch (rule.type) {
    case 'price_gte':
      return quote.price >= rule.value;
    case 'price_lte':
      return quote.price <= rule.value;
    case 'change_percent_gte':
      return quote.changePercent >= rule.value;
    case 'change_percent_lte':
      return quote.changePercent <= rule.value;
    case 'amount_gte':
      return (quote.amount ?? 0) >= rule.value;
    case 'near_limit_up':
      return quote.limitUp !== null && quote.price >= quote.limitUp * (1 - rule.value / 100);
    case 'near_limit_down':
      return (
        quote.limitDown !== null && quote.price <= quote.limitDown * (1 + rule.value / 100)
      );
    default:
      return false;
  }
}

export function formatAlertRule(rule: AlertRule): string {
  switch (rule.type) {
    case 'price_gte':
      return `价格 >= ${rule.value}`;
    case 'price_lte':
      return `价格 <= ${rule.value}`;
    case 'change_percent_gte':
      return `涨幅 >= ${rule.value}%`;
    case 'change_percent_lte':
      return `涨幅 <= ${rule.value}%`;
    case 'amount_gte':
      return `成交额 >= ${rule.value}万`;
    case 'near_limit_up':
      return `接近涨停 ${rule.value}%`;
    case 'near_limit_down':
      return `接近跌停 ${rule.value}%`;
    default:
      return rule.type;
  }
}

export function selectTriggeredAlerts(
  rules: AlertRule[],
  quotesByCode: Map<string, FullQuote>,
  now: number
): AlertRule[] {
  return rules.filter((rule) => {
    if (!rule.enabled) {
      return false;
    }
    const quote = quotesByCode.get(normalizeStockCode(rule.code));
    if (!quote) {
      return false;
    }
    if (now - rule.lastTriggeredAt < rule.cooldownSec * 1000) {
      return false;
    }
    return matchesAlertRule(rule, quote);
  });
}
