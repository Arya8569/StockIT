export interface InventoryItem {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  category: 'Grocery' | 'Dairy & Bakery' | 'Personal Care' | 'Snacks & Beverages' | 'Household' | 'Pharmacy' | 'General' | 'Medical Devices' | 'Wellness' | string;
  currentStock: number;
  quantity?: number;
  reorderLevel: number;
  costPrice: number;
  sellingPrice: number;
  unitPrice?: number;
  unit_price?: number;
  expiryDate: string; // YYYY-MM-DD
  expiry_date?: string;
  daysToExpiry: number;
  salesVelocityPerDay: number;
  dailySalesVelocity?: number;
  daily_sales_velocity?: number;
  status: 'healthy' | 'near-expiry' | 'overstock' | 'stockout';
  estimatedDaysToStockout: number;
  daysOfStockRemaining?: number;
  riskValue: number; // Value in INR at risk (expiry or dead capital)
  valueAtRisk?: number;
  triageReason?: string;
  recommendedDiscount?: number;
}

export interface PromoTemplate {
  id: string;
  type: 'flash_sale' | 'bundle' | 'clearance' | 'loyalty_deal' | 'whatsapp_blast';
  title: string;
  tagline: string;
  targetAudience: string;
  suggestedDiscountPercent: number;
  hindiHeadline: string;
  englishHeadline: string;
  hinglishCopy: string;
  whatsappMessage: string;
}

export interface StoreProfile {
  name: string;
  subtitle: string;
  locality: string;
  phone: string;
  upiId: string;
}
