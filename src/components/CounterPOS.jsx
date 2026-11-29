import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle, 
  Tag, 
  Zap, 
  RotateCcw, 
  AlertTriangle, 
  CreditCard, 
  DollarSign,
  Barcode,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { InvoiceModal } from './InvoiceModal';

export const CounterPOS = ({ 
  products = [], 
  onCheckout, 
  onSeedDemo, 
  storeProfile,
  isLiveSupabase 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState([]);
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [completedInvoice, setCompletedInvoice] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category || 'General'));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  // Filtered products for quick-tap counter
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch = !term || 
        (p.name && p.name.toLowerCase().includes(term)) ||
        (p.barcode && p.barcode.toLowerCase().includes(term)) ||
        (p.category && p.category.toLowerCase().includes(term));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchTerm]);

  // Add item to cart
  const handleAddToCart = (product) => {
    if (product.quantity <= 0) return;

    setCart(prev => {
      const existing = prev.find(item => item.barcode === product.barcode);
      const defaultDiscount = (product.status === 'near-expiry' || product.status === 'overstock')
        ? (product.recommendedDiscount || 20)
        : 0;

      if (existing) {
        // Cap quantity at product.quantity
        if (existing.qty >= product.quantity) return prev;
        return prev.map(item => 
          item.barcode === product.barcode 
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      const unitPrice = Number(product.unit_price || product.sellingPrice || 0);
      const finalPrice = defaultDiscount > 0 
        ? Math.round(unitPrice * (1 - defaultDiscount / 100))
        : unitPrice;

      return [...prev, {
        barcode: product.barcode,
        name: product.name,
        category: product.category,
        maxStock: product.quantity,
        unit_price: unitPrice,
        appliedDiscountPercent: defaultDiscount,
        hasDiscountToggled: defaultDiscount > 0,
        finalPricePerUnit: finalPrice,
        status: product.status,
        recommendedDiscount: product.recommendedDiscount || 20,
        qty: 1
      }];
    });
  };

  // Adjust quantity
  const handleUpdateQty = (barcode, delta) => {
    setCart(prev => prev.map(item => {
      if (item.barcode !== barcode) return item;
      const newQty = item.qty + delta;
      if (newQty <= 0) return null;
      if (newQty > item.maxStock) return item;
      return { ...item, qty: newQty };
    }).filter(Boolean));
  };

  // Toggle clearance discount right at counter checkout
  const handleToggleDiscount = (barcode) => {
    setCart(prev => prev.map(item => {
      if (item.barcode !== barcode) return item;
      const willEnable = !item.hasDiscountToggled;
      const discountPct = willEnable ? (item.recommendedDiscount || 20) : 0;
      const finalPrice = discountPct > 0 
        ? Math.round(item.unit_price * (1 - discountPct / 100))
        : item.unit_price;

      return {
        ...item,
        hasDiscountToggled: willEnable,
        appliedDiscountPercent: discountPct,
        finalPricePerUnit: finalPrice
      };
    }));
  };

  // Remove from cart
  const handleRemoveFromCart = (barcode) => {
    setCart(prev => prev.filter(item => item.barcode !== barcode));
  };

  // Financial calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.unit_price * item.qty), 0);
  }, [cart]);

  const grandTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.finalPricePerUnit * item.qty), 0);
  }, [cart]);

  const discountTotal = subtotal - grandTotal;

  // Checkout handler
  const handleCompleteCheckout = async () => {
    if (cart.length === 0 || isProcessing) return;
    setIsProcessing(true);
    setCheckoutError(null);

    try {
      const result = await onCheckout({
        cartItems: cart,
        subtotal,
        discountTotal,
        grandTotal,
        paymentMode
      });

      if (result?.success) {
        setCompletedInvoice(result.invoice);
        setCart([]); // Clear cart
      } else {
        setCheckoutError('Transaction could not be completed.');
      }
    } catch (err) {
      setCheckoutError(err.message || 'Error executing checkout');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Counter Controls */}
      <div className="bg-[#213D48] text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#DCEEF3] text-[#213D48] flex items-center justify-center font-black shadow-inner flex-shrink-0">
            <ShoppingCart className="w-6 h-6 text-[#213D48]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Billing Counter
              </h2>
            </div>
            <p className="text-xs text-[#DCEEF3]/80 mt-0.5">
              Fast product lookup and customer billing with 1-click clearance discounts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onSeedDemo}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#DCEEF3] hover:bg-white text-[#1A333E] transition-all shadow-sm"
            title="Upsert 15 realistic Indian Kirana, Dairy, Bakery, and Pharmacy SKUs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#213D48]" />
            <span>Seed / Reset Demo Inventory</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Left Product Lookup (60%) vs Right Bill Cart (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Fast Product Lookup */}
        <section aria-label="Fast Product Lookup" className="lg:col-span-7 bg-white rounded-3xl border border-[#B8D4DE] p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#507382] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Product Name or Barcode (e.g. 8901058001129)..."
                aria-label="Search products or barcodes to bill"
                className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#F3F8FA] text-[#162B33] rounded-full border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 font-medium"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear product search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#507382] hover:text-[#162B33]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Barcode Scanner Prompt indicator */}
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#E4EFF3] text-[#213D48] text-[11px] font-bold whitespace-nowrap">
              <Zap className="w-3.5 h-3.5 text-[#D99B78]" />
              <span>Tap Item to Bill</span>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#213D48] text-white shadow-sm'
                    : 'bg-[#E4EFF3] text-[#162B33] hover:bg-[#DCEEF3]'
                }`}
                role="tab"
                aria-selected={selectedCategory === cat}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <div className="col-span-2 py-12 text-center text-[#507382]">
                <p className="text-xs font-semibold">No products found for "{searchTerm}".</p>
                <p className="text-[11px] mt-1">Try another keyword or category filter.</p>
              </div>
            ) : (
              filteredProducts.map((p) => {
                const threshold = Number(p.reorderLevel ?? p.reorder_level ?? p.threshold ?? 5);
                const isOutOfStock = p.quantity <= 0;
                const isStockoutRisk = p.status === 'stockout' || p.quantity <= threshold || isOutOfStock;
                const isNearExpiry = !isStockoutRisk && p.status === 'near-expiry';
                const isOverstock = !isStockoutRisk && p.status === 'overstock';

                return (
                  <div
                    key={p.barcode}
                    onClick={() => !isOutOfStock && handleAddToCart(p)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !isOutOfStock && handleAddToCart(p)}
                    role="button"
                    tabIndex={isOutOfStock ? -1 : 0}
                    aria-label={`Add ${p.name} to bill, Price ₹${p.unit_price || p.unitPrice}`}
                    className={`p-3.5 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
                      isOutOfStock
                        ? 'opacity-50 bg-slate-50 border-slate-200 cursor-not-allowed'
                        : isStockoutRisk
                        ? 'bg-white hover:bg-[#FDF6F4] border-[#D9826C]/80 hover:border-[#BA4931] cursor-pointer shadow-sm hover:shadow'
                        : 'bg-white hover:bg-[#F3F8FA] border-[#B8D4DE] hover:border-[#213D48] cursor-pointer shadow-sm hover:shadow'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-mono text-[#507382] truncate max-w-[120px]">
                          {p.barcode}
                        </span>
                        
                        {isStockoutRisk && (
                          <span className="text-[9px] font-bold text-[#BA4931] bg-[#FCEEEA] border border-[#D9826C]/50 px-2 py-0.2 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" /> Low Stock
                          </span>
                        )}
                        {isNearExpiry && (
                          <span className="text-[9px] font-bold text-[#B36841] bg-[#FBF0EA] border border-[#D99B78]/50 px-2 py-0.2 rounded-full">
                            ⚡ {p.daysToExpiry}d left
                          </span>
                        )}
                        {isOverstock && (
                          <span className="text-[9px] font-bold text-[#213D48] bg-[#DCE8EE] border border-[#B8D4DE] px-2 py-0.2 rounded-full">
                            Overstock
                          </span>
                        )}
                        {!isStockoutRisk && !isNearExpiry && !isOverstock && p.status === 'healthy' && (
                          <span className="text-[9px] font-bold text-emerald-800 bg-[#E2F1EE] border border-emerald-300 px-2 py-0.2 rounded-full">
                            Healthy
                          </span>
                        )}
                      </div>

                      {/* Product Name */}
                      <h4 className="font-bold text-[#162B33] text-xs leading-snug line-clamp-2">
                        {p.name}
                      </h4>
                      <p className="text-[10px] text-[#507382] mt-0.5">{p.category}</p>
                    </div>

                    {/* Price and Stock Indicator */}
                    <div className="mt-3 pt-2 border-t border-[#B8D4DE]/40 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-black text-[#162B33]">
                          ₹{p.unit_price}
                        </div>
                        {isStockoutRisk ? (
                          <div className="text-[10px] text-[#BA4931] font-bold flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>Below Threshold ({p.quantity}/{threshold})</span>
                          </div>
                        ) : (isNearExpiry || isOverstock) && (
                          <div className="text-[10px] text-amber-800 font-bold flex items-center gap-0.5">
                            <Tag className="w-2.5 h-2.5" />
                            <span>{p.recommendedDiscount}% Promo Available</span>
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <span className={`text-[11px] font-bold ${isOutOfStock ? 'text-red-700' : isStockoutRisk ? 'text-[#BA4931]' : 'text-[#507382]'}`}>
                          {isOutOfStock ? '0 Stock' : `${p.quantity} in stock`}
                        </span>
                        <div className="text-[9px] text-[#507382]">
                          Vel: {p.daily_sales_velocity || 1}/d
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Panel: Live Customer Bill / Invoice Cart */}
        <section id="billing-cart-panel" aria-label="Customer Bill Checkout" className="lg:col-span-5 bg-white rounded-3xl border border-[#B8D4DE] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#B8D4DE]/60">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#213D48]" />
              <h3 className="text-base font-bold text-[#162B33]">Live Counter Cart</h3>
            </div>
            <div className="text-xs font-bold text-[#507382]">
              {cart.reduce((n, it) => n + it.qty, 0)} Items
            </div>
          </div>

          {/* Cart Items List */}
          <div className="space-y-2.5 min-h-[220px] max-h-[340px] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-14 text-center text-[#507382] space-y-2">
                <ShoppingCart className="w-8 h-8 mx-auto text-[#B8D4DE]" />
                <p className="text-xs font-semibold">Cart is currently empty.</p>
                <p className="text-[11px] text-[#507382]">
                  Click products on the left or search by barcode to add items to customer invoice.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.barcode}
                  className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#B8D4DE] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="overflow-hidden">
                      <div className="font-bold text-xs text-[#162B33] truncate">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-[#507382] font-mono">
                        {item.barcode}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFromCart(item.barcode)}
                      className="text-slate-400 hover:text-red-600 p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded"
                      title="Remove"
                      aria-label={`Remove ${item.name} from bill`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quantity & Price Controls */}
                  <div className="flex items-center justify-between">
                    {/* Stepper */}
                    <div className="flex items-center border border-[#B8D4DE] rounded-full bg-white overflow-hidden">
                      <button
                        onClick={() => handleUpdateQty(item.barcode, -1)}
                        className="px-2.5 py-1 text-[#213D48] hover:bg-[#DCEEF3] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#213D48]"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-black text-[#162B33]">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => handleUpdateQty(item.barcode, 1)}
                        disabled={item.qty >= item.maxStock}
                        className={`px-2.5 py-1 text-[#213D48] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#213D48] ${
                          item.qty >= item.maxStock ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#DCEEF3]'
                        }`}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Price with Discount */}
                    <div className="text-right">
                      {item.hasDiscountToggled && item.appliedDiscountPercent > 0 ? (
                        <div>
                          <span className="text-[10px] text-[#507382] line-through mr-1">
                            ₹{item.unit_price * item.qty}
                          </span>
                          <span className="text-xs font-black text-emerald-800">
                            ₹{item.finalPricePerUnit * item.qty}
                          </span>
                        </div>
                      ) : (
                        <div className="text-xs font-black text-[#162B33]">
                          ₹{item.unit_price * item.qty}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Near-Expiry / Overstock Clearance Discount Toggle */}
                  {(item.status === 'near-expiry' || item.status === 'overstock') && (
                    <div className="pt-1.5 border-t border-[#B8D4DE]/40 flex items-center justify-between">
                      <span className="text-[10px] text-[#B36841] font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#D99B78]" />
                        Apply {item.recommendedDiscount}% Clearance Deal:
                      </span>
                      <button
                        onClick={() => handleToggleDiscount(item.barcode)}
                        aria-label={`Toggle clearance discount for ${item.name}`}
                        aria-pressed={item.hasDiscountToggled}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
                          item.hasDiscountToggled
                            ? 'bg-amber-600 text-white'
                            : 'bg-[#E4EFF3] text-[#213D48] hover:bg-[#DCEEF3]'
                        }`}
                      >
                        {item.hasDiscountToggled ? 'Discount ON' : '+ Apply Discount'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Payment & Bill Summary */}
          <div className="pt-3 border-t border-[#B8D4DE] space-y-3">
            {/* Payment Method Selector */}
            <div>
              <label className="text-[10px] font-bold uppercase text-[#507382] block mb-1">
                Payment Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['CASH', 'UPI', 'CARD'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setPaymentMode(mode)}
                    className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                      paymentMode === mode
                        ? 'bg-[#213D48] text-white shadow-sm'
                        : 'bg-[#F3F8FA] text-[#507382] border border-[#B8D4DE] hover:bg-[#E4EFF3]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div className="bg-[#E4EFF3]/60 rounded-2xl p-3.5 space-y-1.5 text-xs text-[#162B33] border border-[#B8D4DE]">
              <div className="flex justify-between text-[#507382]">
                <span>Item Subtotal:</span>
                <span className="font-semibold text-[#162B33]">₹{subtotal.toFixed(2)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Clearance Savings:
                  </span>
                  <span>-₹{discountTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#B8D4DE]/60 text-base font-black">
                <span>Grand Total:</span>
                <span className="text-xl text-emerald-800">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold border border-red-200">
                {checkoutError}
              </div>
            )}

            {/* Checkout Action */}
            <button
              onClick={handleCompleteCheckout}
              disabled={cart.length === 0 || isProcessing}
              className={`w-full py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-150 ${
                cart.length === 0 || isProcessing
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-[#213D48] hover:bg-[#162B33] text-white hover:shadow-lg'
              }`}
            >
              <CheckCircle className="w-4 h-4 text-[#DCEEF3]" />
              <span>{isProcessing ? 'Updating Stock & Supabase...' : 'Complete Checkout & Update Stock'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Invoice Receipt Modal */}
      {completedInvoice && (
        <InvoiceModal
          invoice={completedInvoice}
          storeProfile={storeProfile}
          onClose={() => setCompletedInvoice(null)}
        />
      )}

      {/* Mobile Floating Cart Summary */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-16 sm:bottom-20 md:bottom-4 left-4 right-4 z-30 animate-fade-in">
          <button
            onClick={() => {
              const el = document.getElementById('billing-cart-panel');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full bg-[#213D48] text-white py-3 px-5 rounded-2xl shadow-2xl flex items-center justify-between border border-white/20 text-xs font-bold"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#DCEEF3]" />
              <span>{cart.reduce((n, it) => n + it.qty, 0)} Items</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-emerald-300">₹{grandTotal.toFixed(2)}</span>
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">View Cart &darr;</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
