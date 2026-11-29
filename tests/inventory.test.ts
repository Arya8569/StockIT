import { describe, it, expect } from 'vitest';
import { 
  calculateDaysToExpiry, 
  determineItemStatus, 
  calculateRiskValue, 
  formatINR,
  parseCSV 
} from '../src/utils/inventoryEngine';
import { generatePromosForItem } from '../src/utils/promoEngine';
import { SAMPLE_INVENTORY, INITIAL_STORE_PROFILE } from '../src/data/sampleData';

describe('Inventory Engine Unit Tests', () => {
  it('correctly calculates days to expiry', () => {
    // Reference date in engine is 2026-11-29
    const days = calculateDaysToExpiry('2026-12-02');
    expect(days).toBe(3);
  });

  it('determines stockout when current stock is severely depleted', () => {
    const status = determineItemStatus(3, 20, 100, 2);
    expect(status).toBe('stockout');
  });

  it('determines near-expiry when daysToExpiry <= 14', () => {
    const status = determineItemStatus(25, 10, 5, 1);
    expect(status).toBe('near-expiry');
  });

  it('determines overstock when stock cover is excessively high', () => {
    const status = determineItemStatus(100, 10, 120, 0.5);
    expect(status).toBe('overstock');
  });

  it('computes near-expiry risk value as entire stock times cost price', () => {
    const risk = calculateRiskValue('near-expiry', 40, 25, 10);
    expect(risk).toBe(1000);
  });

  it('formats currency correctly in INR format', () => {
    const formatted = formatINR(1500);
    expect(formatted).toContain('1,500');
  });

  it('parses CSV data accurately', () => {
    const csv = `SKU,Name,Category,CurrentStock,ReorderLevel,CostPrice,SellingPrice,ExpiryDate,SalesVelocity
SKU-TEST-1,Test Item 1,Grocery,50,10,30,40,2026-12-05,2.0`;
    const parsed = parseCSV(csv);
    expect(parsed.length).toBe(1);
    expect(parsed[0].name).toBe('Test Item 1');
    expect(parsed[0].status).toBe('near-expiry');
  });
});

describe('Promo Studio Generation Tests', () => {
  it('generates tailored promotional strategies including WhatsApp messages', () => {
    const item = SAMPLE_INVENTORY[0]; // Amul milk near-expiry
    const promos = generatePromosForItem(item, INITIAL_STORE_PROFILE);
    expect(promos.length).toBeGreaterThanOrEqual(3);
    expect(promos[0].whatsappMessage).toContain('SPECIAL EVENING OFFER');
    expect(promos[0].hinglishCopy).toContain('chhoot');
  });
});
