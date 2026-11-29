import { describe, it, expect } from 'vitest';
import { 
  classifyInventoryItem, 
  parseAndValidateCSV, 
  generateSampleCSVContent,
  TRIAGE_TYPES 
} from '../src/utils/triageEngine';
import { 
  getKiranaBakeryPreset, 
  getPharmacyPreset 
} from '../src/data/sampleInventory';
import { 
  loadSamplePreset, 
  checkoutCart, 
  fetchProducts 
} from '../src/services/inventoryService';

describe('StockIt Automated Stock Triage Engine Tests', () => {
  it('identifies NEAR_EXPIRY item with <= 5 days to expiry and sets recommended discount', () => {
    const nearDate = new Date();
    nearDate.setDate(nearDate.getDate() + 2);
    const item = {
      name: 'Fresh Bread',
      quantity: 20,
      unitPrice: 50,
      expiryDate: nearDate.toISOString().split('T')[0],
      dailySalesVelocity: 5
    };
    const triage = classifyInventoryItem(item);
    expect(triage.status).toBe(TRIAGE_TYPES.NEAR_EXPIRY);
    expect(triage.recommendedDiscount).toBe(40); // <= 2 days is 40%
    expect(triage.valueAtRisk).toBe(1000);
    expect(triage.triageReason).toContain('Expires in 2 day(s)');
  });

  it('sets recommended discount to 25% for items expiring in 3 to 5 days', () => {
    const nearDate = new Date();
    nearDate.setDate(nearDate.getDate() + 4);
    const item = {
      name: 'Greek Yogurt',
      quantity: 10,
      unitPrice: 65,
      expiryDate: nearDate.toISOString().split('T')[0],
      dailySalesVelocity: 2
    };
    const triage = classifyInventoryItem(item);
    expect(triage.status).toBe(TRIAGE_TYPES.NEAR_EXPIRY);
    expect(triage.recommendedDiscount).toBe(25);
  });

  it('identifies STOCKOUT_RISK when daysOfStockRemaining <= 3 and velocity >= 3', () => {
    const farDate = new Date();
    farDate.setDate(farDate.getDate() + 100);
    const item = {
      name: 'Full Cream Milk',
      quantity: 12,
      unitPrice: 72,
      expiryDate: farDate.toISOString().split('T')[0],
      dailySalesVelocity: 8.0 // 12 / 8 = 1.5 days cover
    };
    const triage = classifyInventoryItem(item);
    expect(triage.status).toBe(TRIAGE_TYPES.STOCKOUT_RISK);
    expect(triage.recommendedDiscount).toBe(0);
    expect(triage.triageReason).toContain('Critical stockout risk');
  });

  it('identifies DEAD_STOCK when daysOfStockRemaining >= 30', () => {
    const farDate = new Date();
    farDate.setDate(farDate.getDate() + 300);
    const item = {
      name: 'Extra Virgin Olive Oil',
      quantity: 36,
      unitPrice: 680,
      expiryDate: farDate.toISOString().split('T')[0],
      dailySalesVelocity: 0.5 // 72 days cover
    };
    const triage = classifyInventoryItem(item);
    expect(triage.status).toBe(TRIAGE_TYPES.DEAD_STOCK);
    expect(triage.recommendedDiscount).toBe(20);
    expect(triage.valueAtRisk).toBe(36 * 680);
  });

  it('safely parses CSV, validates numbers, and skips/reports malformed rows', () => {
    const csv = `Barcode,Name,Category,Quantity,UnitPrice,DailySalesVelocity,ExpiryDate
8901063012011,Artisan Bread,Bakery,20,50.00,5.0,2026-12-05
8901058002010,Invalid Qty Item,Bakery,-5,90.00,2.0,2026-12-05
8901058003154,,Bakery,15,65.00,3.0,2026-12-05
8901058004123,Invalid Price Item,Grocery,10,-10.00,1.0,2026-12-05`;

    const result = parseAndValidateCSV(csv);
    expect(result.items.length).toBe(1);
    expect(result.items[0].name).toBe('Artisan Bread');
    expect(result.errors.length).toBe(3);
  });

  it('generates downloadable sample CSV content', () => {
    const sample = getKiranaBakeryPreset();
    const csv = generateSampleCSVContent(sample);
    expect(csv).toContain('Barcode,Name,Category');
    expect(csv).toContain('Artisan Whole Wheat Bread');
  });
});

describe('Preset Store Datasets & Switching', () => {
  it('Kirana & Bakery preset includes all 4 triage categories', () => {
    const items = getKiranaBakeryPreset();
    expect(items.length).toBe(15);

    const classified = items.map(it => classifyInventoryItem(it));
    expect(classified.filter(c => c.status === TRIAGE_TYPES.NEAR_EXPIRY).length).toBe(4);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.DEAD_STOCK).length).toBe(3);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.STOCKOUT_RISK).length).toBe(2);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.HEALTHY).length).toBe(6);
  });

  it('Pharmacy preset includes all 4 triage categories', () => {
    const items = getPharmacyPreset();
    expect(items.length).toBe(15);

    const classified = items.map(it => classifyInventoryItem(it));
    expect(classified.filter(c => c.status === TRIAGE_TYPES.NEAR_EXPIRY).length).toBe(4);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.DEAD_STOCK).length).toBe(3);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.STOCKOUT_RISK).length).toBe(2);
    expect(classified.filter(c => c.status === TRIAGE_TYPES.HEALTHY).length).toBe(6);
  });

  it('switches presets and refreshes inventory properly', async () => {
    const pharmacyItems = await loadSamplePreset('pharmacy');
    expect(pharmacyItems.length).toBe(15);
    expect(pharmacyItems[0].name).toContain('Refresh Tears');

    const kiranaItems = await loadSamplePreset('kirana');
    expect(kiranaItems.length).toBe(15);
    expect(kiranaItems[0].name).toContain('Artisan Whole Wheat');
  });
});
