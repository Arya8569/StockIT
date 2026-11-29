/**
 * StockIt Automated Stock Triage Engine
 * Pure, well-documented functions for local Kirana inventory health classification
 */

export const TRIAGE_TYPES = {
  NEAR_EXPIRY: 'NEAR_EXPIRY',
  STOCKOUT_RISK: 'STOCKOUT_RISK',
  DEAD_STOCK: 'DEAD_STOCK',
  HEALTHY: 'HEALTHY'
};

/**
 * Calculates calendar day difference between target date and reference date
 * @param {string|Date} targetDate 
 * @param {Date} referenceDate 
 * @returns {number}
 */
export function calculateDaysToExpiry(targetDate, referenceDate = new Date()) {
  if (!targetDate) return 999;
  const ref = new Date(referenceDate);
  ref.setHours(0, 0, 0, 0);

  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);

  const diffMs = target.getTime() - ref.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Classifies an inventory item into one of the 4 core triage categories:
 * - NEAR_EXPIRY: daysToExpiry <= 5
 * - STOCKOUT_RISK: daysOfStockRemaining <= 3 and dailySalesVelocity >= 3
 * - DEAD_STOCK: daysOfStockRemaining >= 30
 * - HEALTHY: all other balanced items
 * 
 * Computes:
 * - recommendedDiscount: 40% if <= 2 days, 25% if 3-5 days, 20% for dead stock, 0% otherwise
 * - valueAtRisk: quantity * unitPrice
 * - triageReason: concise, informative explanation with ₹ risk
 * 
 * @param {Object} item 
 * @param {Date} referenceDate 
 * @returns {Object}
 */
export function classifyInventoryItem(item, referenceDate = new Date()) {
  const quantity = Math.max(0, Number(item.quantity ?? item.currentStock ?? 0));
  const unitPrice = Math.max(0, Number(item.unitPrice ?? item.unit_price ?? item.sellingPrice ?? 0));
  const velocity = Math.max(0, Number(item.dailySalesVelocity ?? item.daily_sales_velocity ?? item.salesVelocityPerDay ?? 1));
  const expiryDate = item.expiryDate ?? item.expiry_date;
  const threshold = Number(item.reorderLevel ?? item.reorder_level ?? item.threshold ?? 5);

  const daysToExpiry = calculateDaysToExpiry(expiryDate, referenceDate);
  const daysOfStockRemaining = parseFloat((quantity / Math.max(velocity, 0.1)).toFixed(1));
  const valueAtRisk = Math.round(quantity * unitPrice);

  // 1. CRITICAL STOCKOUT / LOW STOCK ALERT (Highest Priority when stock is below threshold):
  // When quantity drops at or below product threshold (or 0), merchant must reorder immediately
  const isBelowThreshold = quantity <= threshold || quantity === 0;

  if (isBelowThreshold) {
    return {
      status: TRIAGE_TYPES.STOCKOUT_RISK,
      code: 'stockout',
      label: 'Low Stock',
      daysToExpiry,
      daysOfStockRemaining,
      reorderLevel: threshold,
      recommendedDiscount: 0,
      valueAtRisk: 0,
      triageReason: quantity === 0
        ? 'Out of stock (0 units remaining) — reorder immediately'
        : `Critical stockout risk: Low stock alert (${quantity} units remaining, at or below threshold of ${threshold}) — reorder immediately`
    };
  }

  // 2. NEAR_EXPIRY: Expiring in 5 days or fewer (with stock above threshold)
  if (daysToExpiry <= 5 && daysToExpiry >= 0) {
    const recommendedDiscount = daysToExpiry <= 2 ? 40 : 25;
    return {
      status: TRIAGE_TYPES.NEAR_EXPIRY,
      code: 'near-expiry',
      label: 'Near-Expiry',
      daysToExpiry,
      daysOfStockRemaining,
      reorderLevel: threshold,
      recommendedDiscount,
      valueAtRisk,
      triageReason: `Expires in ${daysToExpiry} day(s) — clear immediately to recover ₹${valueAtRisk.toLocaleString('en-IN')}`
    };
  }

  // 3. FAST-MOVING STOCKOUT RISK: Stock above threshold but high velocity leaves <= 3 days of cover
  if (daysOfStockRemaining <= 3 && velocity >= 3) {
    return {
      status: TRIAGE_TYPES.STOCKOUT_RISK,
      code: 'stockout',
      label: 'Stockout Risk',
      daysToExpiry,
      daysOfStockRemaining,
      reorderLevel: threshold,
      recommendedDiscount: 0,
      valueAtRisk: 0,
      triageReason: `Critical stockout risk (${daysOfStockRemaining} days cover at ${velocity}/day) — reorder immediately`
    };
  }

  // 3. DEAD_STOCK: High stock with >= 30 days of supply
  if (daysOfStockRemaining >= 30) {
    return {
      status: TRIAGE_TYPES.DEAD_STOCK,
      code: 'overstock',
      label: 'Dead / Overstock',
      daysToExpiry,
      daysOfStockRemaining,
      reorderLevel: threshold,
      recommendedDiscount: 20,
      valueAtRisk,
      triageReason: `Dead capital (${daysOfStockRemaining} days cover) — apply 20% discount or bundle promo to release ₹${valueAtRisk.toLocaleString('en-IN')}`
    };
  }

  // 4. HEALTHY: Normal turnover and safe expiry
  return {
    status: TRIAGE_TYPES.HEALTHY,
    code: 'healthy',
    label: 'Healthy Stock',
    daysToExpiry,
    daysOfStockRemaining,
    reorderLevel: threshold,
    recommendedDiscount: 0,
    valueAtRisk: 0,
    triageReason: `Healthy stock turnover (${daysOfStockRemaining} days of supply remaining)`
  };
}

/**
 * Safely parses uploaded CSV text, validates numeric fields, skips malformed rows,
 * and returns { items, errors }
 * 
 * @param {string} csvText 
 * @returns {{ items: Array, errors: Array<string> }}
 */
export function parseAndValidateCSV(csvText) {
  if (!csvText || typeof csvText !== 'string') {
    return { items: [], errors: ['Empty or invalid CSV file content'] };
  }

  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length <= 1) {
    return { items: [], errors: ['CSV contains header only or is empty'] };
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[\s_-]+/g, ''));
  const items = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    const row = rawLine.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    if (row.length < 3) {
      errors.push(`Row ${i + 1}: Insufficient columns (expected at least barcode, name, quantity)`);
      continue;
    }

    const getVal = (candidates) => {
      for (const name of candidates) {
        const idx = headers.indexOf(name);
        if (idx !== -1 && row[idx] !== undefined && row[idx] !== '') return row[idx];
      }
      return undefined;
    };

    const barcode = getVal(['barcode', 'sku', 'code', 'id']) || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    const name = getVal(['name', 'productname', 'item', 'product']);
    const category = getVal(['category', 'type', 'dept']) || 'General';
    const rawQty = getVal(['quantity', 'stock', 'currentstock', 'qty']);
    const rawPrice = getVal(['unitprice', 'price', 'mrp', 'sellingprice']);
    const rawVelocity = getVal(['dailysalesvelocity', 'salesvelocity', 'velocity']);
    const rawExpiry = getVal(['expirydate', 'expiry', 'expdate']);
    const rawThreshold = getVal(['reorderlevel', 'reorder_level', 'threshold', 'minstock']);

    // Name validation
    if (!name) {
      errors.push(`Row ${i + 1}: Missing product name`);
      continue;
    }

    // Quantity validation (must be >= 0)
    const quantity = parseInt(rawQty, 10);
    if (isNaN(quantity) || quantity < 0) {
      errors.push(`Row ${i + 1} (${name}): Invalid quantity "${rawQty}". Must be an integer >= 0`);
      continue;
    }

    // Unit price validation (must be > 0)
    const unitPrice = parseFloat(rawPrice);
    if (isNaN(unitPrice) || unitPrice <= 0) {
      errors.push(`Row ${i + 1} (${name}): Invalid unit price "${rawPrice}". Must be a number > 0`);
      continue;
    }

    const velocity = !isNaN(parseFloat(rawVelocity)) && parseFloat(rawVelocity) >= 0 
      ? parseFloat(rawVelocity) 
      : 1.0;

    const expiryDate = rawExpiry || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const reorderLevel = !isNaN(parseInt(rawThreshold, 10)) && parseInt(rawThreshold, 10) > 0
      ? parseInt(rawThreshold, 10)
      : 5;

    items.push({
      barcode,
      name,
      category,
      quantity,
      unitPrice,
      dailySalesVelocity: velocity,
      expiryDate,
      reorderLevel,
      reorder_level: reorderLevel,
      unit_price: unitPrice,
      daily_sales_velocity: velocity,
      expiry_date: expiryDate
    });
  }

  return { items, errors };
}

/**
 * Generates sample CSV text for downloading
 * @param {Array} sampleItems 
 * @returns {string}
 */
export function generateSampleCSVContent(sampleItems = []) {
  const headers = 'Barcode,Name,Category,Quantity,UnitPrice,DailySalesVelocity,ExpiryDate';
  const rows = sampleItems.map(item => 
    `"${item.barcode}","${item.name}","${item.category}",${item.quantity},${item.unitPrice || item.unit_price},${item.dailySalesVelocity || item.daily_sales_velocity},"${item.expiryDate || item.expiry_date}"`
  );
  return [headers, ...rows].join('\n');
}
