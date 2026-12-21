import { describe, expect, it } from 'vitest';
import type { TodayTimelineResponse } from 'stock-sdk';
import { calculateTimelineStrength, getLimitPercent, isLimitDown, isLimitUp } from './analysis';

describe('getLimitPercent', () => {
  it('uses board-specific limits', () => {
    expect(getLimitPercent('sh600000')).toBe(10);
    expect(getLimitPercent('sz300750')).toBe(20);
    expect(getLimitPercent('sh688981')).toBe(20);
    expect(getLimitPercent('bj920002')).toBe(30);
    expect(getLimitPercent('bj430047')).toBe(30);
  });
});

describe('isLimitUp / isLimitDown', () => {
  it('prefers the quote limit price when it is available', () => {
    const quote = {
      code: 'sh600165',
      name: '*ST样例',
      changePercent: 6,
      price: 2.6,
      limitUp: 2.6,
      limitDown: 2.13,
    };
    expect(isLimitUp(quote)).toBe(true);
    expect(isLimitUp({ ...quote, price: 2.55 })).toBe(false);
    expect(isLimitDown({ ...quote, price: 2.13 })).toBe(true);
    expect(isLimitDown({ ...quote, price: 2.14 })).toBe(false);
  });

  it('falls back to the change percent tolerance without limit prices', () => {
    expect(isLimitUp({ code: 'sh600000', name: '样例', changePercent: 9.95 })).toBe(true);
    expect(isLimitUp({ code: 'sh600000', name: '样例', changePercent: 9.5 })).toBe(false);
    expect(isLimitUp({ code: 'sz300001', name: '样例', changePercent: 10 })).toBe(false);
    expect(isLimitDown({ code: 'sz300001', name: '样例', changePercent: -19.9 })).toBe(true);
  });

  it('ignores missing or zero prices and change percent', () => {
    expect(isLimitUp({ code: 'sh600000', name: '样例', changePercent: null })).toBe(false);
    expect(isLimitDown({ code: 'sh600000', name: '样例', changePercent: null })).toBe(false);
    expect(
      isLimitUp({ code: 'sh600000', name: '样例', changePercent: 10, price: 0, limitUp: 0 })
    ).toBe(false);
  });
});

describe('calculateTimelineStrength', () => {
  it('returns a zero ratio for an empty timeline', () => {
    const timeline = { data: [] } as unknown as TodayTimelineResponse;
    expect(calculateTimelineStrength(timeline)).toEqual({ ratio: 0, points: [] });
  });

  it('computes the share of points at or above the average price', () => {
    const timeline = {
      data: [
        { time: '09:30', price: 10, avgPrice: 10 },
        { time: '09:31', price: 10.2, avgPrice: 10.1 },
        { time: '09:32', price: 9.9, avgPrice: 10.05 },
        { time: '09:33', price: 10.1, avgPrice: 10.05 },
      ],
    } as unknown as TodayTimelineResponse;

    const { ratio, points } = calculateTimelineStrength(timeline);
    expect(ratio).toBe(75);
    expect(points).toHaveLength(4);
  });
});
