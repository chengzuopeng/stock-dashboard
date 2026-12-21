import type { IndustryBoard } from 'stock-sdk';

const PRIMARY_INDUSTRY_NAMES = [
  '农林牧渔',
  '基础化工',
  '钢铁',
  '有色金属',
  '电子',
  '家用电器',
  '食品饮料',
  '纺织服饰',
  '轻工制造',
  '医药生物',
  '公用事业',
  '交通运输',
  '房地产',
  '商贸零售',
  '社会服务',
  '综合',
  '建筑材料',
  '建筑装饰',
  '电力设备',
  '国防军工',
  '计算机',
  '传媒',
  '通信',
  '银行',
  '非银金融',
  '汽车',
  '机械设备',
  '煤炭',
  '石油石化',
  '环保',
  '美容护理',
];

const LEVEL_SUFFIX = /[ⅠⅡⅢ]+$/;

export function selectPrimaryIndustries(list: IndustryBoard[]): IndustryBoard[] {
  const primary = list.filter((item) => PRIMARY_INDUSTRY_NAMES.includes(item.name));
  if (primary.length > 0) {
    return primary;
  }
  const seen = new Map<string, IndustryBoard>();
  for (const item of list) {
    const key = item.name.replace(LEVEL_SUFFIX, '');
    if (!seen.has(key)) {
      seen.set(key, item);
    }
  }
  return Array.from(seen.values());
}
