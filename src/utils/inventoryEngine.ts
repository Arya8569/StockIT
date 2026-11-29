import { InventoryItem } from '../types';

export function calculateDaysToExpiry(expiryDateStr: string): number {
  const today = new Date('2026-11-29'); // Reference baseline date
  const expiry = new Date(expiryDateStr);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function determineItemStatus(
  currentStock: number,
  reorderLevel: number,
  daysToExpiry: number,
  salesVelocityPerDay: number
): 'healthy' | 'near-expiry' | 'overstock' | 'stockout' {
  if (currentStock <= reorderLevel * 0.3 || currentStock <= 5) {
    return 'stockout';
  }
  if (daysToExpiry <= 14) {
    return 'near-expiry';
  }
  const daysOfCover = salesVelocityPerDay > 0 ? currentStock / salesVelocityPerDay : 999;
  if (daysOfCover > 45 && currentStock > reorderLevel * 2) {
    return 'overstock';
  }
  return 'healthy';
}

export function calculateRiskValue(
  status: 'healthy' | 'near-expiry' | 'overstock' | 'stockout',
  currentStock: number,
  costPrice: number,
  reorderLevel: number
): number {
  if (status === 'near-expiry') {
    return Math.round(currentStock * costPrice);
  }
  if (status === 'overstock') {
    const excess = Math.max(0, currentStock - reorderLevel * 2);
    return Math.round(excess * costPrice);
  }
  return 0;
}

export function formatINR(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(val);
}

export function parseCSV(csvContent: string): Partial<InventoryItem>[] {
  const lines = csvContent.trim().split(/\r?\n/);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const items: Partial<InventoryItem>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',').map(c => c.trim());
    if (row.length < 4 || !row[0]) continue;

    const sku = row[headers.indexOf('sku')] || `SKU-${Date.now()}-${i}`;
    const name = row[headers.indexOf('name')] || row[headers.indexOf('item')] || 'Unknown Item';
    const category = (row[headers.indexOf('category')] || 'General') as InventoryItem['category'];
    const currentStock = parseFloat(row[headers.indexOf('currentstock')] || row[headers.indexOf('stock')] || '0') || 0;
    const reorderLevel = parseFloat(row[headers.indexOf('reorderlevel')] || '10') || 10;
    const costPrice = parseFloat(row[headers.indexOf('costprice')] || row[headers.indexOf('cost')] || '50') || 50;
    const sellingPrice = parseFloat(row[headers.indexOf('sellingprice')] || row[headers.indexOf('mrp')] || row[headers.indexOf('price')] || '65') || 65;
    const expiryDate = row[headers.indexOf('expirydate')] || row[headers.indexOf('expiry')] || '2027-01-01';
    const salesVelocityPerDay = parseFloat(row[headers.indexOf('salesvelocity')] || row[headers.indexOf('velocity')] || '1.5') || 1.5;

    const daysToExpiry = calculateDaysToExpiry(expiryDate);
    const status = determineItemStatus(currentStock, reorderLevel, daysToExpiry, salesVelocityPerDay);
    const riskValue = calculateRiskValue(status, currentStock, costPrice, reorderLevel);
    const estimatedDaysToStockout = salesVelocityPerDay > 0 ? parseFloat((currentStock / salesVelocityPerDay).toFixed(1)) : 999;

    items.push({
      id: `ITEM-${Date.now()}-${i}`,
      sku,
      name,
      category,
      currentStock,
      reorderLevel,
      costPrice,
      sellingPrice,
      expiryDate,
      daysToExpiry,
      salesVelocityPerDay,
      status,
      estimatedDaysToStockout,
      riskValue
    });
  }

  return items;
}

export function generateCSVTemplate(items: InventoryItem[]): string {
  const headers = 'SKU,Name,Category,CurrentStock,ReorderLevel,CostPrice,SellingPrice,ExpiryDate,SalesVelocity';
  const rows = items.map(it => 
    `"${it.sku}","${it.name}","${it.category}",${it.currentStock},${it.reorderLevel},${it.costPrice},${it.sellingPrice},"${it.expiryDate}",${it.salesVelocityPerDay}`
  );
  return [headers, ...rows].join('\n');
}
