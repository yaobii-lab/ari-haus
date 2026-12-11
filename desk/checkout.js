// Fixed test fixtures for the fictional shop. All monetary amounts are in cents.
export const markets = {
  FR: { name: ['法国', 'France'], rate: 20, expected: { EU10: 10800, EU20: 9600, NONE: 12000 } },
  DE: { name: ['德国', 'Germany'], rate: 19, expected: { EU10: 10710, EU20: 9520, NONE: 11900 } },
  NL: { name: ['荷兰', 'Netherlands'], rate: 21, expected: { EU10: 10890, EU20: 9680, NONE: 12100 } }
};
export const discounts = { EU10: 1000, EU20: 2000, NONE: 0 };
export const money = cents => '€' + (cents / 100).toFixed(2);

export function receipt(country, coupon) {
  const market = markets[country];
  const discount = discounts[coupon];
  const subtotal = 10000 - discount;
  const tax = Math.round(subtotal * market.rate / 100);
  // A coupon returned the discounted subtotal before the tax step.
  const before = discount ? subtotal : subtotal + tax;
  const after = subtotal + tax;
  return { country, coupon, discount, tax, before, after, expected: market.expected[coupon] };
}

export const extras = {
  nl: ['加测荷兰站', 'Include the Netherlands'],
  control: ['也测一下不用券', 'Test without a coupon']
};
export function cases(scope) {
  const countries = scope.has('nl') ? ['FR','DE','NL'] : ['FR','DE'];
  const coupons = scope.has('control') ? ['EU10','EU20','NONE'] : ['EU10','EU20'];
  return countries.flatMap(country => coupons.map(coupon => receipt(country, coupon)));
}
export function report(scope) {
  const rows = cases(scope);
  const passed = rows.filter(row => row.after === row.expected).length;
  const failedBefore = rows.filter(row => row.before !== row.expected).length;
  return [
    `修复前有 ${failedBefore} 项漏算税费。修复后 ${passed}/${rows.length} 项金额与预期一致。`,
    `${failedBefore} cases missed tax before the fix. Now ${passed}/${rows.length} match the expected totals.`
  ];
}
