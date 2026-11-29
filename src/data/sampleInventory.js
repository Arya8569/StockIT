/**
 * Realistic Indian neighborhood store datasets for StockIt
 * Generates dynamic expiry dates relative to current date to reliably trigger triage statuses:
 * - NEAR_EXPIRY: expiring in 1 to 5 days
 * - DEAD_STOCK: days of stock remaining >= 30 days
 * - STOCKOUT_RISK: days of stock remaining <= 3 days (daily sales velocity >= 3)
 * - HEALTHY: safe turnover and distant expiry
 */

export function getRelativeDateStr(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

/**
 * Preset 1: Kirana & Bakery Mix (15 SKUs)
 */
export function getKiranaBakeryPreset() {
  return [
    // 1. Near Expiry (Bread - 2 days left) -> NEAR_EXPIRY
    {
      id: 'kb-001',
      barcode: '8901063012011',
      name: 'Artisan Whole Wheat Bread 400g',
      category: 'Dairy & Bakery',
      quantity: 24,
      reorderLevel: 8,
      unitPrice: 50.00,
      dailySalesVelocity: 6.0,
      expiryDate: getRelativeDateStr(2)
    },
    // 2. Near Expiry (Fresh Paneer - 3 days left) -> NEAR_EXPIRY
    {
      id: 'kb-002',
      barcode: '8901058002010',
      name: 'Fresh Malai Paneer 200g',
      category: 'Dairy & Bakery',
      quantity: 18,
      reorderLevel: 6,
      unitPrice: 95.00,
      dailySalesVelocity: 4.0,
      expiryDate: getRelativeDateStr(3)
    },
    // 3. Near Expiry (Greek Yogurt - 4 days left) -> NEAR_EXPIRY
    {
      id: 'kb-003',
      barcode: '8901058003154',
      name: 'Epigamia Greek Yogurt Blueberry 100g',
      category: 'Dairy & Bakery',
      quantity: 20,
      reorderLevel: 5,
      unitPrice: 65.00,
      dailySalesVelocity: 3.0,
      expiryDate: getRelativeDateStr(4)
    },
    // 4. Near Expiry (Artisan Cupcakes - 1 day left) -> NEAR_EXPIRY
    {
      id: 'kb-004',
      barcode: '8908001122334',
      name: 'Artisan Choco Lava Cupcakes (Pack of 2)',
      category: 'Dairy & Bakery',
      quantity: 16,
      reorderLevel: 5,
      unitPrice: 120.00,
      dailySalesVelocity: 5.0,
      expiryDate: getRelativeDateStr(1)
    },
    // 5. Dead / Overstock (Imported Olive Oil) -> DEAD_STOCK (>30 days cover)
    {
      id: 'kb-005',
      barcode: '8906007289011',
      name: 'Borges Extra Virgin Olive Oil 500ml',
      category: 'Grocery',
      quantity: 36,
      reorderLevel: 4,
      unitPrice: 680.00,
      dailySalesVelocity: 0.5, // 72 days cover
      expiryDate: getRelativeDateStr(365)
    },
    // 6. Dead / Overstock (Festive Gift Box) -> DEAD_STOCK
    {
      id: 'kb-006',
      barcode: '8901063099991',
      name: 'Cadbury Celebrations Premium Festive Box',
      category: 'Snacks & Beverages',
      quantity: 28,
      reorderLevel: 4,
      unitPrice: 350.00,
      dailySalesVelocity: 0.4, // 70 days cover
      expiryDate: getRelativeDateStr(180)
    },
    // 7. Dead / Overstock (Herbal Tea Tin) -> DEAD_STOCK
    {
      id: 'kb-007',
      barcode: '8901030456782',
      name: 'Organic India Tulsi Green Tea Tin 100g',
      category: 'Snacks & Beverages',
      quantity: 32,
      reorderLevel: 5,
      unitPrice: 275.00,
      dailySalesVelocity: 0.6, // 53 days cover
      expiryDate: getRelativeDateStr(300)
    },
    // 8. Stockout Alert (Full Cream Milk 1L) -> STOCKOUT_RISK (days cover <= 3, vel >= 3)
    {
      id: 'kb-008',
      barcode: '8901058001129',
      name: 'Amul Gold Full Cream Milk 1L Tetra',
      category: 'Dairy & Bakery',
      quantity: 12, // 12 / 8.0 = 1.5 days of stock
      reorderLevel: 10,
      unitPrice: 72.00,
      dailySalesVelocity: 8.0,
      expiryDate: getRelativeDateStr(90)
    },
    // 9. Stockout Alert (Farm Eggs 6-pack) -> STOCKOUT_RISK
    {
      id: 'kb-009',
      barcode: '8908009988771',
      name: 'Farm Fresh White Eggs (6-pack Tray)',
      category: 'Dairy & Bakery',
      quantity: 15, // 15 / 6.0 = 2.5 days of stock
      reorderLevel: 10,
      unitPrice: 55.00,
      dailySalesVelocity: 6.0,
      expiryDate: getRelativeDateStr(20)
    },
    // 10. Healthy Stock (Atta 10kg) -> HEALTHY
    {
      id: 'kb-010',
      barcode: '8901725131018',
      name: 'Aashirvaad Shudh Chakki Atta 10kg',
      category: 'Grocery',
      quantity: 40, // 40 / 4.0 = 10 days cover
      reorderLevel: 6,
      unitPrice: 475.00,
      dailySalesVelocity: 4.0,
      expiryDate: getRelativeDateStr(150)
    },
    // 11. Healthy Stock (Tata Salt 1kg) -> HEALTHY
    {
      id: 'kb-011',
      barcode: '8904004400115',
      name: 'Tata Salt Vacuum Evaporated 1kg',
      category: 'Grocery',
      quantity: 50, // 50 / 5.0 = 10 days cover
      reorderLevel: 10,
      unitPrice: 28.00,
      dailySalesVelocity: 5.0,
      expiryDate: getRelativeDateStr(360)
    },
    // 12. Healthy Stock (Maggi Noodles) -> HEALTHY
    {
      id: 'kb-012',
      barcode: '8901058852332',
      name: 'Maggi 2-Minute Masala Noodles Pack of 12',
      category: 'Snacks & Beverages',
      quantity: 36, // 36 / 4.0 = 9 days cover
      reorderLevel: 12,
      unitPrice: 168.00,
      dailySalesVelocity: 4.0,
      expiryDate: getRelativeDateStr(180)
    },
    // 13. Healthy Stock (Fortune Soya Oil 1L) -> HEALTHY
    {
      id: 'kb-013',
      barcode: '8906007281023',
      name: 'Fortune Soya Health Refined Oil 1L',
      category: 'Grocery',
      quantity: 35, // 35 / 2.5 = 14 days cover
      reorderLevel: 8,
      unitPrice: 135.00,
      dailySalesVelocity: 2.5,
      expiryDate: getRelativeDateStr(210)
    },
    // 14. Healthy Stock (Surf Excel Detergent 1kg) -> HEALTHY
    {
      id: 'kb-014',
      barcode: '8901030010507',
      name: 'Surf Excel Easy Wash Detergent Powder 1kg',
      category: 'Household',
      quantity: 28, // 28 / 2.0 = 14 days cover
      reorderLevel: 6,
      unitPrice: 140.00,
      dailySalesVelocity: 2.0,
      expiryDate: getRelativeDateStr(400)
    },
    // 15. Healthy Stock (Dettol Soap 3-pack) -> HEALTHY
    {
      id: 'kb-015',
      barcode: '8901396001026',
      name: 'Dettol Original Bathing Soap 75g (Buy 3)',
      category: 'Personal Care',
      quantity: 32, // 32 / 2.5 = 12.8 days cover
      reorderLevel: 10,
      unitPrice: 150.00,
      dailySalesVelocity: 2.5,
      expiryDate: getRelativeDateStr(270)
    }
  ];
}

/**
 * Preset 2: Neighborhood Pharmacy (15 SKUs)
 */
export function getPharmacyPreset() {
  return [
    // 1. Near Expiry (Eye Drops - 2 days left) -> NEAR_EXPIRY
    {
      id: 'ph-001',
      barcode: '8901117001001',
      name: 'Refresh Tears Lubricant Eye Drops 10ml',
      category: 'Pharmacy',
      quantity: 15,
      unitPrice: 180.00,
      dailySalesVelocity: 2.5,
      expiryDate: getRelativeDateStr(2)
    },
    // 2. Near Expiry (Vitamin C Chewable - 4 days left) -> NEAR_EXPIRY
    {
      id: 'ph-002',
      barcode: '8901117001002',
      name: 'Limcee Vitamin C 500mg Chewable (Strip of 15)',
      category: 'Pharmacy',
      quantity: 25,
      unitPrice: 28.00,
      dailySalesVelocity: 3.0,
      expiryDate: getRelativeDateStr(4)
    },
    // 3. Near Expiry (Antacid Gel - 3 days left) -> NEAR_EXPIRY
    {
      id: 'ph-003',
      barcode: '8901117001003',
      name: 'Digene Acidity Relief Gel Mint 200ml',
      category: 'Pharmacy',
      quantity: 18,
      unitPrice: 145.00,
      dailySalesVelocity: 2.0,
      expiryDate: getRelativeDateStr(3)
    },
    // 4. Near Expiry (Probiotic Sachet - 5 days left) -> NEAR_EXPIRY
    {
      id: 'ph-004',
      barcode: '8901117001004',
      name: 'Econorm 250mg Probiotic Powder Sachets (6s)',
      category: 'Pharmacy',
      quantity: 20,
      unitPrice: 210.00,
      dailySalesVelocity: 1.5,
      expiryDate: getRelativeDateStr(5)
    },
    // 5. Dead / Overstock (Digital Blood Pressure Monitor) -> DEAD_STOCK
    {
      id: 'ph-005',
      barcode: '8901117001005',
      name: 'Omron Upper Arm Blood Pressure Monitor',
      category: 'Medical Devices',
      quantity: 12,
      unitPrice: 2250.00,
      dailySalesVelocity: 0.1, // 120 days cover
      expiryDate: getRelativeDateStr(720)
    },
    // 6. Dead / Overstock (Glucosamine Joint Care) -> DEAD_STOCK
    {
      id: 'ph-006',
      barcode: '8901117001006',
      name: 'Seven Seas JointCare Extra High Strength 30s',
      category: 'Wellness',
      quantity: 22,
      unitPrice: 580.00,
      dailySalesVelocity: 0.3, // 73 days cover
      expiryDate: getRelativeDateStr(400)
    },
    // 7. Dead / Overstock (Herbal Cough Syrup Bulk) -> DEAD_STOCK
    {
      id: 'ph-007',
      barcode: '8901117001007',
      name: 'Koflet-H Ginger Lozenges Dispenser Box 200s',
      category: 'Pharmacy',
      quantity: 45,
      unitPrice: 320.00,
      dailySalesVelocity: 0.8, // 56 days cover
      expiryDate: getRelativeDateStr(360)
    },
    // 8. Stockout Alert (Paracetamol 650mg) -> STOCKOUT_RISK (cover <= 3, vel >= 3)
    {
      id: 'ph-008',
      barcode: '8901117002012',
      name: 'Dolo 650mg Paracetamol Tablets (Strip of 15)',
      category: 'Pharmacy',
      quantity: 18, // 18 / 8.0 = 2.25 days cover
      unitPrice: 34.00,
      dailySalesVelocity: 8.0,
      expiryDate: getRelativeDateStr(240)
    },
    // 9. Stockout Alert (ORS Electrolyte Liquid) -> STOCKOUT_RISK
    {
      id: 'ph-009',
      barcode: '8901117001009',
      name: 'Electral Ready-to-Drink Apple ORS Tetra 200ml',
      category: 'Pharmacy',
      quantity: 12, // 12 / 5.0 = 2.4 days cover
      unitPrice: 40.00,
      dailySalesVelocity: 5.0,
      expiryDate: getRelativeDateStr(180)
    },
    // 10. Healthy (Volini Spray 100g) -> HEALTHY
    {
      id: 'ph-010',
      barcode: '8901117001010',
      name: 'Volini Maxx Pain Relief Spray 100g',
      category: 'Pharmacy',
      quantity: 25,
      unitPrice: 220.00,
      dailySalesVelocity: 2.0, // 12.5 days cover
      expiryDate: getRelativeDateStr(300)
    },
    // 11. Healthy (Band-Aid Washproof 50s) -> HEALTHY
    {
      id: 'ph-011',
      barcode: '8901117001011',
      name: 'Band-Aid Washproof Adhesive Bandages Box 50s',
      category: 'Pharmacy',
      quantity: 30,
      unitPrice: 130.00,
      dailySalesVelocity: 2.2,
      expiryDate: getRelativeDateStr(450)
    },
    // 12. Healthy (Vicks VapoRub 50ml) -> HEALTHY
    {
      id: 'ph-012',
      barcode: '8901117001012',
      name: 'Vicks VapoRub Balm Cold Relief 50ml',
      category: 'Pharmacy',
      quantity: 26,
      unitPrice: 155.00,
      dailySalesVelocity: 2.0,
      expiryDate: getRelativeDateStr(365)
    },
    // 13. Healthy (Moov Pain Relief Cream 50g) -> HEALTHY
    {
      id: 'ph-013',
      barcode: '8901117001013',
      name: 'Moov Fast Pain Relief Ayurvedic Cream 50g',
      category: 'Pharmacy',
      quantity: 28,
      unitPrice: 140.00,
      dailySalesVelocity: 1.8,
      expiryDate: getRelativeDateStr(320)
    },
    // 14. Healthy (Betadine Antiseptic Solution 100ml) -> HEALTHY
    {
      id: 'ph-014',
      barcode: '8901117001014',
      name: 'Betadine 5% Antiseptic Solution 100ml',
      category: 'Pharmacy',
      quantity: 24,
      unitPrice: 125.00,
      dailySalesVelocity: 1.5,
      expiryDate: getRelativeDateStr(360)
    },
    // 15. Healthy (Horlicks Nutrition Drink 500g) -> HEALTHY
    {
      id: 'ph-015',
      barcode: '8901117001015',
      name: 'Horlicks Classic Malt Health Drink 500g Refill',
      category: 'Wellness',
      quantity: 20,
      unitPrice: 265.00,
      dailySalesVelocity: 1.6,
      expiryDate: getRelativeDateStr(240)
    }
  ];
}
