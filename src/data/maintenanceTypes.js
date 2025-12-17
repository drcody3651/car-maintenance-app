export const MAINTENANCE_TYPES = [
  { id: 'engine_oil', name: '엔진오일', intervalKm: 10000, intervalMonths: 6 },
  { id: 'air_filter', name: '에어필터', intervalKm: 20000, intervalMonths: 12 },
  { id: 'brake_pad', name: '브레이크패드', intervalKm: 30000, intervalMonths: 24 },
  { id: 'tire', name: '타이어', intervalKm: 40000, intervalMonths: 36 },
  { id: 'cabin_filter', name: '에어컨필터', intervalKm: 15000, intervalMonths: 12 },
  { id: 'transmission', name: '미션오일', intervalKm: 60000, intervalMonths: 48 },
  { id: 'coolant', name: '냉각수', intervalKm: 40000, intervalMonths: 24 },
  { id: 'spark_plug', name: '점화플러그', intervalKm: 40000, intervalMonths: 36 },
  { id: 'battery', name: '배터리', intervalKm: 60000, intervalMonths: 36 },
  { id: 'other', name: '기타', intervalKm: null, intervalMonths: null },
];

export const MAX_VEHICLES = 10;
