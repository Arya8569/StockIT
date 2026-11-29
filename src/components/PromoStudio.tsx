import React, { useState, useMemo } from 'react';
import { InventoryItem, StoreProfile } from '../types';
import { PromoStudioModal } from './PromoStudioModal';
import { Sparkles, Megaphone, ArrowRight, Clock, ArchiveX, Search, Tag } from 'lucide-react';
import { formatINR } from '../utils/inventoryEngine';

interface PromoStudioProps {
  items: InventoryItem[];
  storeProfile: StoreProfile;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
  onSelectPromoItem?: (item: InventoryItem) => void;
}

export const PromoStudio: React.FC<PromoStudioProps> = ({
  items,
  storeProfile,
  searchQuery = '',
  setSearchQuery,
  onSelectPromoItem
}) => {
  const [localSelectedItem, setLocalSelectedItem] = useState<InventoryItem | null>(null);

  const handleLaunchPromo = (item: InventoryItem) => {
    if (onSelectPromoItem) {
      onSelectPromoItem(item);
    } else {
      setLocalSelectedItem(item);
    }
  };

  // Search filtering
  const query = (searchQuery || '').toLowerCase().trim();
  const isSearching = query.length > 0;

  const matchedItems = useMemo(() => {
    if (!isSearching) return [];
    return items.filter(it => 
      (it.name && it.name.toLowerCase().includes(query)) ||
      (it.barcode && it.barcode.toLowerCase().includes(query)) ||
      (it.category && it.category.toLowerCase().includes(query)) ||
      (it.sku && it.sku.toLowerCase().includes(query))
    );
  }, [items, query, isSearching]);

  // Clearance candidates
  const nearExpiryItems = items.filter(it => it.status === 'near-expiry');
  const overstockItems = items.filter(it => it.status === 'overstock');
  const healthyItems = items.filter(it => it.status === 'healthy' || !it.status);

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="bg-gradient-to-r from-[#213D48] to-[#2C4F5E] text-white rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEEF3]/20 text-[#DCEEF3] text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
            Local Store Marketing Assistant
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-white">
            Promo Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#DCEEF3]/85 max-w-xl mt-1 leading-relaxed">
            Generate high-converting customer WhatsApp messages and printable shelf posters in Marathi, Hinglish, or English.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center min-w-[180px] self-stretch md:self-auto">
          <div className="text-2xl font-black text-[#DCEEF3]">
            {nearExpiryItems.length + overstockItems.length}
          </div>
          <div className="text-xs text-white/80 font-medium">Clearance Candidates</div>
          <div className="mt-1.5 text-[11px] text-emerald-300 font-semibold">
            Ready for 1-click broadcast
          </div>
        </div>
      </div>

      {/* Dedicated In-Studio Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#B8D4DE] shadow-sm">
        <label htmlFor="promo-studio-search" className="sr-only">Search products to create a promo</label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#507382] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="promo-studio-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery?.(e.target.value)}
            placeholder="Search any product name, barcode, or category for promos (e.g. Bread, Paneer, Milk, Oil)..."
            className="w-full pl-9 pr-10 py-2.5 sm:py-3 text-xs sm:text-sm bg-[#F3F8FA] text-[#162B33] rounded-xl border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery?.('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#507382] hover:text-[#162B33] font-bold p-1"
              aria-label="Clear promo search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Case 1: Search Active -> Render Filtered Results */}
      {isSearching && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#B8D4DE]/60">
            <div>
              <h3 className="text-base font-bold text-[#162B33] flex items-center gap-2">
                <Search className="w-4 h-4 text-[#213D48]" />
                <span>Search Results for "{searchQuery}"</span>
                <span className="text-xs bg-[#213D48] text-white px-2 py-0.5 rounded-full font-bold">
                  {matchedItems.length} found
                </span>
              </h3>
              <p className="text-xs text-[#507382]">Click any item to immediately generate WhatsApp copy and print shelf posters</p>
            </div>
            {setSearchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#213D48] font-bold hover:underline self-start sm:self-auto"
              >
                Clear Search & View All
              </button>
            )}
          </div>

          {matchedItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#507382] bg-white rounded-2xl border border-[#B8D4DE] p-6">
              <p className="font-bold text-sm text-[#162B33]">No products matched "{searchQuery}"</p>
              <p className="mt-1">Try another keyword, barcode, or category (e.g. Bread, Milk, Oil, Atta).</p>
              {setSearchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-3 px-4 py-1.5 rounded-full text-xs font-bold bg-[#213D48] text-white"
                >
                  Show All Clearance Items
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matchedItems.map(item => {
                const isNearExpiry = item.status === 'near-expiry';
                const isOverstock = item.status === 'overstock';
                const stockQty = item.currentStock ?? item.quantity ?? 0;
                const unitPrice = item.unitPrice ?? item.unit_price ?? 0;

                return (
                  <div
                    key={item.id || item.barcode}
                    className="bg-white rounded-2xl p-4 border border-[#B8D4DE] hover:border-[#213D48] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        {isNearExpiry ? (
                          <span className="font-bold text-[#B36841] bg-[#FBF0EA] px-2.5 py-0.5 rounded-full border border-[#D99B78]/40">
                            ⚡ Expires in {item.daysToExpiry}d
                          </span>
                        ) : isOverstock ? (
                          <span className="font-bold text-[#213D48] bg-[#DCE8EE] px-2.5 py-0.5 rounded-full border border-[#B8D4DE]">
                            Dead / Overstock
                          </span>
                        ) : (
                          <span className="font-bold text-emerald-800 bg-[#E2F1EE] px-2.5 py-0.5 rounded-full border border-emerald-300">
                            Healthy Stock
                          </span>
                        )}
                        <span className="text-[10px] text-[#507382] font-mono">{item.barcode}</span>
                      </div>

                      <h4 className="font-bold text-[#162B33] text-sm mb-1">{item.name}</h4>
                      <div className="flex items-center justify-between text-xs text-[#507382] mb-3">
                        <span>Price: <strong className="text-[#162B33]">₹{unitPrice}</strong></span>
                        <span>Stock: <strong className="text-[#162B33]">{stockQty} units</strong></span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleLaunchPromo(item)}
                      className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      aria-label={`Launch Promo Studio for ${item.name}`}
                    >
                      <Megaphone className="w-3.5 h-3.5 text-[#D99B78]" />
                      <span>Launch Promo Studio</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Case 2: No search query -> Render Categorized Clearance Sections */}
      {!isSearching && (
        <>
          {/* Near-Expiry Flash Candidates */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#162B33] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D99B78]" />
                  <span>Critical Flash Clearance (Expiring in &le; 5 Days)</span>
                </h3>
                <p className="text-xs text-[#507382]">Clear these immediately to recover capital and prevent stock expiry loss</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {nearExpiryItems.length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-[#507382] bg-white rounded-2xl border border-[#B8D4DE]">
                  No near-expiry items currently flagged. All products have safe shelf life!
                </div>
              ) : (
                nearExpiryItems.map(item => (
                  <div
                    key={item.id || item.barcode}
                    className="bg-white rounded-2xl p-4 border border-[#D99B78]/60 hover:border-[#D99B78] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-bold text-[#B36841] bg-[#FBF0EA] px-2.5 py-0.5 rounded-full border border-[#D99B78]/40">
                          ⚡ Expires in {item.daysToExpiry} days
                        </span>
                        <span className="font-bold text-[#162B33]">{item.currentStock ?? item.quantity} units</span>
                      </div>
                      <h4 className="font-bold text-[#162B33] text-sm mb-1">{item.name}</h4>
                      <p className="text-xs text-[#507382] mb-3">
                        At-Risk Capital: <strong className="text-[#162B33]">{formatINR(item.riskValue || 0)}</strong>
                      </p>
                    </div>

                    <button
                      onClick={() => handleLaunchPromo(item)}
                      className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      aria-label={`Launch Promo Studio for ${item.name}`}
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      <span>Launch Promo Studio</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Dead / Overstock Clearance */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#162B33] flex items-center gap-2">
                  <ArchiveX className="w-4 h-4 text-[#507382]" />
                  <span>Dead & Overstock Clearance (Free Up Cash Flow)</span>
                </h3>
                <p className="text-xs text-[#507382]">Slow-moving inventory with &gt; 30 days of supply tying up shelf space</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {overstockItems.length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-[#507382] bg-white rounded-2xl border border-[#B8D4DE]">
                  No overstocked products detected. Inventory turnover is healthy!
                </div>
              ) : (
                overstockItems.map(item => (
                  <div
                    key={item.id || item.barcode}
                    className="bg-white rounded-2xl p-4 border border-[#B8D4DE] hover:border-[#507382] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-bold text-[#213D48] bg-[#DCE8EE] px-2.5 py-0.5 rounded-full border border-[#B8D4DE]">
                          Overstock ({item.currentStock ?? item.quantity} in stock)
                        </span>
                        <span className="text-[10px] text-[#507382]">{item.category}</span>
                      </div>
                      <h4 className="font-bold text-[#162B33] text-sm mb-1">{item.name}</h4>
                      <p className="text-xs text-[#507382] mb-3">
                        Tied-Up Capital: <strong className="text-[#162B33]">{formatINR(item.riskValue || 0)}</strong>
                      </p>
                    </div>

                    <button
                      onClick={() => handleLaunchPromo(item)}
                      className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      aria-label={`Launch Promo Studio for ${item.name}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
                      <span>Launch Promo Studio</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* All Store Items (Promote Any Product) */}
          {healthyItems.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-bold text-[#162B33] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#213D48]" />
                    <span>Other Store Catalog Items (Create Regular Promos)</span>
                  </h3>
                  <p className="text-xs text-[#507382]">Promote healthy or popular products to boost weekend or daily customer walk-ins</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {healthyItems.slice(0, 6).map(item => (
                  <div
                    key={item.id || item.barcode}
                    className="bg-white rounded-2xl p-4 border border-[#B8D4DE] hover:border-[#213D48] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-bold text-emerald-800 bg-[#E2F1EE] px-2.5 py-0.5 rounded-full border border-emerald-300">
                          Catalog Item
                        </span>
                        <span className="text-[10px] text-[#507382]">{item.category}</span>
                      </div>
                      <h4 className="font-bold text-[#162B33] text-sm mb-1">{item.name}</h4>
                      <p className="text-xs text-[#507382] mb-3">
                        Price: ₹{item.unitPrice ?? item.unit_price} • {item.currentStock ?? item.quantity} in stock
                      </p>
                    </div>

                    <button
                      onClick={() => handleLaunchPromo(item)}
                      className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#E4EFF3] hover:bg-[#213D48] text-[#213D48] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      aria-label={`Launch Promo Studio for ${item.name}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
                      <span>Create Promo</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Unified Promo Studio Modal fallback */}
      {localSelectedItem && (
        <PromoStudioModal
          item={localSelectedItem}
          storeProfile={storeProfile}
          onClose={() => setLocalSelectedItem(null)}
        />
      )}
    </div>
  );
};
