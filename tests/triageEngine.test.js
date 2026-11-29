import { describe, it, expect } from 'vitest';
import { 
  TRIAGE_TYPES, 
  calculateDaysToExpiry, 
  classifyInventoryItem, 
  parseAndValidateCSV,
  generateSampleCSVContent
} from '../src/utils/triageEngine.js';

describe('Stock Triage Engine - Unit & Integration Tests', () => {
  const mockRefDate = new Date('2026-11-29T00:00:00Z');

  describe('calculateDaysToExpiry', () => {
    it('calculates calendar days accurately', () => {
      const target = '2026-12-01'; // 2 days difference from Nov 29
      const days = calculateDaysToExpiry(target, mockRefDate);
      expect(days).toBe(2);
    });

    it('returns 999 for empty target dates', () => {
      expect(calculateDaysToExpiry('', mockRefDate)).toBe(999);
      expect(calculateDaysToExpiry(null, mockRefDate)).toBe(999);
    });
  });

  describe('Near-Expiry Classification & Dynamic Discounting', () => {
    it('applies 40% discount for items expiring in 1-2 days', () => {
      const urgentItem = {
        name: 'Whole Wheat Bread 400g',
        quantity: 20,
        unitPrice: 50,
        dailySalesVelocity: 2,
        expiryDate: '2026-12-01' // 2 days away
      };

      const result = classifyInventoryItem(urgentItem, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.NEAR_EXPIRY);
      expect(result.code).toBe('near-expiry');
      expect(result.daysToExpiry).toBe(2);
      expect(result.recommendedDiscount).toBe(40);
      expect(result.valueAtRisk).toBe(1000); // 20 * 50
      expect(result.triageReason).toContain('Expires in 2 day(s)');
    });

    it('applies 25% discount for items expiring in 3-5 days', () => {
      const nearExpiryItem = {
        name: 'Fresh Cow Milk 1L',
        quantity: 15,
        unitPrice: 65,
        dailySalesVelocity: 5,
        expiryDate: '2026-12-03' // 4 days away
      };

      const result = classifyInventoryItem(nearExpiryItem, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.NEAR_EXPIRY);
      expect(result.daysToExpiry).toBe(4);
      expect(result.recommendedDiscount).toBe(25);
      expect(result.valueAtRisk).toBe(975); // 15 * 65
    });
  });

  describe('Dead / Overstock Detection', () => {
    it('identifies dead stock when days of stock remaining >= 30', () => {
      const slowMovingItem = {
        name: 'Borges Extra Virgin Olive Oil 500ml',
        quantity: 40,
        unitPrice: 680,
        dailySalesVelocity: 0.5, // 40 / 0.5 = 80 days of supply
        expiryDate: '2027-05-15'
      };

      const result = classifyInventoryItem(slowMovingItem, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.DEAD_STOCK);
      expect(result.code).toBe('overstock');
      expect(result.daysOfStockRemaining).toBeGreaterThanOrEqual(30);
      expect(result.recommendedDiscount).toBe(20);
      expect(result.valueAtRisk).toBe(27200); // 40 * 680
      expect(result.triageReason).toContain('Dead capital');
    });
  });

  describe('Fast-Moving Stockout Risk Alerts', () => {
    it('triggers stockout alert when stock cover <= 3 days and sales velocity >= 3', () => {
      const fastMovingItem = {
        name: 'Tata Salt 1kg',
        quantity: 10,
        unitPrice: 28,
        dailySalesVelocity: 5, // 10 / 5 = 2 days cover
        expiryDate: '2027-08-30'
      };

      const result = classifyInventoryItem(fastMovingItem, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.STOCKOUT_RISK);
      expect(result.code).toBe('stockout');
      expect(result.recommendedDiscount).toBe(0);
      expect(result.daysOfStockRemaining).toBeLessThanOrEqual(3);
      expect(result.triageReason).toContain('Critical stockout risk');
    });

    it('immediately moves to stockout alert with low stock label when stock drops below threshold, even if expiring soon', () => {
      const lowStockNearExpiry = {
        name: 'Epigamia Greek Yogurt Blueberry 100g',
        quantity: 2,
        reorderLevel: 5,
        unitPrice: 65,
        dailySalesVelocity: 4.8,
        expiryDate: '2026-12-03' // 4 days left
      };

      const result = classifyInventoryItem(lowStockNearExpiry, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.STOCKOUT_RISK);
      expect(result.code).toBe('stockout');
      expect(result.label).toBe('Low Stock');
      expect(result.recommendedDiscount).toBe(0);
      expect(result.triageReason).toContain('Low stock alert');
    });
  });

  describe('Healthy Stock Turnover', () => {
    it('classifies balanced items as HEALTHY', () => {
      const healthyItem = {
        name: 'Aashirvaad Atta 10kg',
        quantity: 25,
        unitPrice: 475,
        dailySalesVelocity: 2.5, // 10 days of cover
        expiryDate: '2027-04-10'
      };

      const result = classifyInventoryItem(healthyItem, mockRefDate);
      expect(result.status).toBe(TRIAGE_TYPES.HEALTHY);
      expect(result.code).toBe('healthy');
      expect(result.recommendedDiscount).toBe(0);
    });
  });

  describe('CSV Parser and Validator', () => {
    it('safely parses valid CSV text and normalizes column headers', () => {
      const csv = `Barcode,Name,Category,Quantity,UnitPrice,DailySalesVelocity,ExpiryDate
8901234567890,"Fortune Sunlite Oil 1L",Groceries,30,145,2.5,2027-01-15
8909876543210,"Amul Butter 500g",Dairy,15,275,3.0,2026-12-10`;

      const { items, errors } = parseAndValidateCSV(csv);
      expect(errors).toHaveLength(0);
      expect(items).toHaveLength(2);
      expect(items[0].name).toBe('Fortune Sunlite Oil 1L');
      expect(items[0].quantity).toBe(30);
      expect(items[0].unitPrice).toBe(145);
      expect(items[0].category).toBe('Groceries');
      expect(items[1].name).toBe('Amul Butter 500g');
    });

    it('rejects rows with missing product name', () => {
      const csv = `Barcode,Name,Category,Quantity,UnitPrice
8901111111111,,Groceries,10,100`;

      const { items, errors } = parseAndValidateCSV(csv);
      expect(items).toHaveLength(0);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('Missing product name');
    });

    it('rejects rows with invalid negative quantity', () => {
      const csv = `Barcode,Name,Category,Quantity,UnitPrice
8901111111111,"Maggi Noodles",Snacks,-5,14`;

      const { items, errors } = parseAndValidateCSV(csv);
      expect(items).toHaveLength(0);
      expect(errors[0]).toContain('Invalid quantity "-5"');
    });

    it('rejects rows with invalid or zero unit price', () => {
      const csv = `Barcode,Name,Category,Quantity,UnitPrice
8901111111111,"Britannia Biscuits",Bakery,12,-20`;

      const { items, errors } = parseAndValidateCSV(csv);
      expect(items).toHaveLength(0);
      expect(errors[0]).toContain('Invalid unit price "-20"');
    });

    it('handles empty or malformed CSV inputs gracefully', () => {
      expect(parseAndValidateCSV('')).toEqual({
        items: [],
        errors: ['Empty or invalid CSV file content']
      });

      expect(parseAndValidateCSV('Barcode,Name,Quantity')).toEqual({
        items: [],
        errors: ['CSV contains header only or is empty']
      });
    });

    it('exports sample items to standard CSV string correctly', () => {
      const sample = [{
        barcode: '890100',
        name: 'Bread',
        category: 'Bakery',
        quantity: 10,
        unitPrice: 40,
        dailySalesVelocity: 2,
        expiryDate: '2026-12-05'
      }];

      const output = generateSampleCSVContent(sample);
      expect(output).toContain('Barcode,Name,Category,Quantity,UnitPrice,DailySalesVelocity,ExpiryDate');
      expect(output).toContain('"890100","Bread","Bakery",10,40,2,"2026-12-05"');
    });
  });
});
