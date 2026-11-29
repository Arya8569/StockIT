import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { classifyInventoryItem } from '../utils/triageEngine';
import { getKiranaBakeryPreset, getPharmacyPreset } from '../data/sampleInventory';

const LOCAL_STORAGE_KEY_PRODUCTS = 'stockit_products_v3';
const LOCAL_STORAGE_KEY_INVOICES = 'stockit_invoices_v3';
const LOCAL_STORAGE_KEY_ACTIVE_PRESET = 'stockit_active_preset';

// Local storage helpers
function readLocalProducts() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_PRODUCTS);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to read local products:', err);
  }
  const defaultSeeds = getKiranaBakeryPreset();
  saveLocalProducts(defaultSeeds);
  return defaultSeeds;
}

function saveLocalProducts(products) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  } catch (err) {
    console.warn('Failed to save local products:', err);
  }
}

function readLocalInvoices() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_INVOICES);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to read local invoices:', err);
  }
  return [];
}

function saveLocalInvoices(invoices) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_INVOICES, JSON.stringify(invoices));
  } catch (err) {
    console.warn('Failed to save local invoices:', err);
  }
}

/**
 * Decorates an item with comprehensive Triage analysis fields
 * Unified accessors for components
 */
export function decorateItemWithTriage(item) {
  const triage = classifyInventoryItem(item);
  const qty = Number(item.quantity ?? item.currentStock ?? 0);
  const price = Number(item.unitPrice ?? item.unit_price ?? item.sellingPrice ?? 0);
  const velocity = Number(item.dailySalesVelocity ?? item.daily_sales_velocity ?? item.salesVelocityPerDay ?? 1);
  const expiry = item.expiryDate ?? item.expiry_date;

  return {
    ...item,
    id: item.id || `item-${item.barcode}`,
    barcode: item.barcode,
    sku: item.barcode,
    name: item.name,
    category: item.category || 'General',
    quantity: qty,
    currentStock: qty,
    unitPrice: price,
    unit_price: price,
    sellingPrice: price,
    costPrice: Number(item.cost_price ?? item.costPrice ?? price * 0.8),
    dailySalesVelocity: velocity,
    daily_sales_velocity: velocity,
    salesVelocityPerDay: velocity,
    expiryDate: expiry,
    expiry_date: expiry,
    reorderLevel: Number(item.reorder_level ?? 10),

    // Triage fields
    status: triage.code,
    triageStatus: triage.status,
    triageLabel: triage.label,
    daysToExpiry: triage.daysToExpiry,
    daysOfStockRemaining: triage.daysOfStockRemaining,
    estimatedDaysToStockout: triage.daysOfStockRemaining,
    recommendedDiscount: triage.recommendedDiscount,
    riskValue: triage.valueAtRisk,
    valueAtRisk: triage.valueAtRisk,
    triageReason: triage.triageReason
  };
}

/**
 * Fetch all inventory items
 */
export async function fetchProducts() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      if (data && data.length > 0) {
        return data.map(decorateItemWithTriage);
      }
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to local storage:', err.message);
    }
  }

  const local = readLocalProducts();
  return local.map(decorateItemWithTriage);
}

/**
 * Load or Switch Sample Preset ('kirana' | 'pharmacy')
 * Upserts into Supabase when connected and updates local storage
 */
export async function loadSamplePreset(presetKey = 'kirana') {
  const seedItems = presetKey === 'pharmacy' ? getPharmacyPreset() : getKiranaBakeryPreset();
  localStorage.setItem(LOCAL_STORAGE_KEY_ACTIVE_PRESET, presetKey);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .upsert(
          seedItems.map(p => ({
            barcode: p.barcode,
            name: p.name,
            category: p.category,
            quantity: p.quantity,
            unit_price: p.unitPrice,
            cost_price: Math.round(p.unitPrice * 0.8),
            daily_sales_velocity: p.dailySalesVelocity,
            expiry_date: p.expiryDate,
            reorder_level: 10,
            updated_at: new Date().toISOString()
          })),
          { onConflict: 'barcode' }
        )
        .select();

      if (error) throw error;
      saveLocalProducts(seedItems);
      return (data || seedItems).map(decorateItemWithTriage);
    } catch (err) {
      console.warn('Supabase preset upsert failed, persisting locally:', err.message);
    }
  }

  saveLocalProducts(seedItems);
  return seedItems.map(decorateItemWithTriage);
}

/**
 * Alias for demo seed button
 */
export async function seedDemoInventory() {
  return loadSamplePreset('kirana');
}

/**
 * Batch Upsert items into Supabase and local storage
 */
export async function batchUpsertProducts(items) {
  if (!items || items.length === 0) return [];

  const prepared = items.map(p => ({
    barcode: p.barcode,
    name: p.name,
    category: p.category || 'General',
    quantity: Number(p.quantity ?? 0),
    unit_price: Number(p.unitPrice ?? p.unit_price ?? 0),
    cost_price: Math.round(Number(p.unitPrice ?? p.unit_price ?? 0) * 0.8),
    daily_sales_velocity: Number(p.dailySalesVelocity ?? p.daily_sales_velocity ?? 1),
    expiry_date: p.expiryDate ?? p.expiry_date,
    reorder_level: 10,
    updated_at: new Date().toISOString()
  }));

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .upsert(prepared, { onConflict: 'barcode' })
        .select();

      if (error) throw error;
      if (data) {
        const local = readLocalProducts();
        const merged = [...local];
        for (const item of data) {
          const idx = merged.findIndex(m => m.barcode === item.barcode);
          if (idx !== -1) merged[idx] = item;
          else merged.push(item);
        }
        saveLocalProducts(merged);
        return data.map(decorateItemWithTriage);
      }
    } catch (err) {
      console.warn('Supabase batch upsert failed, continuing locally:', err.message);
    }
  }

  // Local fallback merge
  const local = readLocalProducts();
  const merged = [...local];
  for (const item of prepared) {
    const idx = merged.findIndex(m => m.barcode === item.barcode);
    if (idx !== -1) merged[idx] = { ...merged[idx], ...item };
    else merged.push({ id: `local-${Date.now()}-${Math.random()}`, ...item });
  }
  saveLocalProducts(merged);
  return merged.map(decorateItemWithTriage);
}

/**
 * Complete Counter POS Checkout & Stock update
 */
export async function checkoutCart({ cartItems, subtotal, discountTotal, grandTotal, paymentMode = 'CASH' }) {
  const invoiceNumber = `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = new Date().toISOString();

  const invoiceRecord = {
    invoice_number: invoiceNumber,
    items: cartItems.map(c => ({
      barcode: c.barcode,
      name: c.name,
      quantity: c.qty,
      unit_price: c.unit_price,
      applied_discount_percent: c.appliedDiscountPercent || 0,
      final_price_per_unit: c.finalPricePerUnit,
      line_total: c.finalPricePerUnit * c.qty
    })),
    subtotal: Number(subtotal.toFixed(2)),
    discount_total: Number(discountTotal.toFixed(2)),
    grand_total: Number(grandTotal.toFixed(2)),
    payment_mode: paymentMode,
    created_at: timestamp
  };

  let updatedProducts = [];

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: invData, error: invError } = await supabase
        .from('invoices')
        .insert([invoiceRecord])
        .select()
        .single();

      if (invError) throw invError;

      // Update product stocks
      for (const item of cartItems) {
        const { data: currentProd } = await supabase
          .from('products')
          .select('quantity, daily_sales_velocity')
          .eq('barcode', item.barcode)
          .single();

        if (currentProd) {
          const newQty = Math.max(0, currentProd.quantity - item.qty);
          const newVelocity = Number((Number(currentProd.daily_sales_velocity || 1) + 0.1 * item.qty).toFixed(2));

          await supabase
            .from('products')
            .update({
              quantity: newQty,
              daily_sales_velocity: newVelocity,
              updated_at: new Date().toISOString()
            })
            .eq('barcode', item.barcode);
        }
      }

      const { data: freshList } = await supabase.from('products').select('*');
      if (freshList) {
        updatedProducts = freshList.map(decorateItemWithTriage);
        saveLocalProducts(freshList);
      }

      return {
        success: true,
        invoice: invData || invoiceRecord,
        updatedProducts
      };
    } catch (err) {
      console.warn('Supabase checkout error, falling back to local checkout:', err.message);
    }
  }

  // Local checkout execution
  const localProducts = readLocalProducts();
  const modified = localProducts.map(prod => {
    const inCart = cartItems.find(c => c.barcode === prod.barcode);
    if (inCart) {
      const currentQty = Number(prod.quantity ?? 0);
      const newQty = Math.max(0, currentQty - inCart.qty);
      const newVelocity = Number((Number(prod.dailySalesVelocity ?? prod.daily_sales_velocity ?? 1) + 0.1 * inCart.qty).toFixed(2));
      return {
        ...prod,
        quantity: newQty,
        dailySalesVelocity: newVelocity,
        daily_sales_velocity: newVelocity,
        updated_at: timestamp
      };
    }
    return prod;
  });

  saveLocalProducts(modified);

  const localInvoices = readLocalInvoices();
  const createdInvoice = { id: `inv-${Date.now()}`, ...invoiceRecord };
  localInvoices.unshift(createdInvoice);
  saveLocalInvoices(localInvoices);

  return {
    success: true,
    invoice: createdInvoice,
    updatedProducts: modified.map(decorateItemWithTriage)
  };
}

/**
 * Realtime subscription for external updates
 */
export function subscribeToRealtimeInventory(onProductChange, onInvoiceChange) {
  if (!isSupabaseConfigured || !supabase) return () => {};

  const channel = supabase
    .channel('stockit_realtime_triage_channel')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
      if (onProductChange) onProductChange(payload);
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'invoices' }, (payload) => {
      if (onInvoiceChange) onInvoiceChange(payload);
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
