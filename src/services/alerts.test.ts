import { describe, expect, it } from 'vitest';
import type { FullQuote } from 'stock-sdk';
import type { AlertRule } from '@/types';
import { formatAlertRule, matchesAlertRule, selectTriggeredAlerts } from './alerts';

function makeRule(overrides: Partial<AlertRule>): AlertRule {
  return {
    id: 'alert_1',
    code: 'sh600519',
    name: '样例',
    type: 'price_gte',
    value: 10,
    cooldownSec: 300,
    enabled: true,
    lastTriggeredAt: 0,
    createdAt: 0,
    ...overrides,
  };
}

function makeQuote(overrides: Partial<FullQuote>): FullQuote {
  return {
    code: 'sh600519',
    name: '样例',
    price: 10,
    changePercent: 0,
    amount: 0,
    limitUp: null,
    limitDown: null,
    ...overrides,
  } as FullQuote;
}

describe('matchesAlertRule', () => {
  it('ignores rows without a price', () => {
    expect(matchesAlertRule(makeRule({ type: 'price_lte', value: 100 }), makeQuote({ price: 0 }))).toBe(false);
  });

  it('matches price, change and amount thresholds', () => {
    const quote = makeQuote({ price: 12, changePercent: -3, amount: 5000 });
    expect(matchesAlertRule(makeRule({ type: 'price_gte', value: 12 }), quote)).toBe(true);
    expect(matchesAlertRule(makeRule({ type: 'price_lte', value: 11 }), quote)).toBe(false);
    expect(matchesAlertRule(makeRule({ type: 'change_percent_lte', value: -3 }), quote)).toBe(true);
    expect(matchesAlertRule(makeRule({ type: 'amount_gte', value: 4000 }), quote)).toBe(true);
  });

  it('matches near-limit rules using the limit prices', () => {
    const quote = makeQuote({ price: 9.8, limitUp: 10, limitDown: 8 });
    expect(matchesAlertRule(makeRule({ type: 'near_limit_up', value: 2 }), quote)).toBe(true);
    expect(matchesAlertRule(makeRule({ type: 'near_limit_up', value: 1 }), quote)).toBe(false);
    expect(matchesAlertRule(makeRule({ type: 'near_limit_down', value: 25 }), quote)).toBe(true);
  });
});

describe('selectTriggeredAlerts', () => {
  const now = 1_000_000;

  it('respects enabled flag, cooldown and normalized code lookup', () => {
    const quotes = new Map<string, FullQuote>([['sh600519', makeQuote({ price: 20 })]]);
    const rules = [
      makeRule({ id: 'a', value: 10 }),
      makeRule({ id: 'b', value: 10, enabled: false }),
      makeRule({ id: 'c', value: 10, lastTriggeredAt: now - 1000 }),
    ];
    expect(selectTriggeredAlerts(rules, quotes, now).map((rule) => rule.id)).toEqual(['a']);
  });
});

describe('formatAlertRule', () => {
  it('formats amounts and near-limit thresholds', () => {
    expect(formatAlertRule(makeRule({ type: 'amount_gte', value: 50000 }))).toBe('成交额 >= 50000万');
    expect(formatAlertRule(makeRule({ type: 'near_limit_up', value: 2 }))).toBe('接近涨停 2%');
  });
});
