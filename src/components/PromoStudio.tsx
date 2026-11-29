import React, { useState } from 'react';
import { InventoryItem, StoreProfile } from '../types';
import { PromoStudioModal } from './PromoStudioModal';
import { Sparkles, Megaphone, ArrowRight, Clock, ArchiveX } from 'lucide-react';
import { formatINR } from '../utils/inventoryEngine';

interface PromoStudioProps {
  items: InventoryItem[];
  storeProfile: StoreProfile;
}

export const PromoStudio: React.FC<PromoStudioProps> = ({
  items,
  storeProfile
}) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  // Clearance candidates
  const nearExpiryItems = items.filter(it => it.status === 'near-expiry');
  const overstockItems = items.filter(it => it.status === 'overstock');

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="bg-gradient-to-r from-[#213D48] to-[#2C4F5E] text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEEF3]/20 text-[#DCEEF3] text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
            Local Store Assistant
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Promo Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#DCEEF3]/85 max-w-xl mt-1 leading-relaxed">
            Create high-converting customer WhatsApp messages and printable shelf posters for your store.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center min-w-[200px]">
          <div className="text-2xl font-black text-[#DCEEF3]">
            {nearExpiryItems.length + overstockItems.length}
          </div>
          <div className="text-xs text-white/80 font-medium">Clearance Candidates</div>
          <div className="mt-2 text-[11px] text-emerald-300 font-semibold">
            Ready for 1-click broadcast
          </div>
        </div>
      </div>

      {/* Near-Expiry Flash Candidates */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-[#162B33] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D99B78]" />
              Critical Flash Clearance (Expiring in &le; 5 Days)
            </h3>
            <p className="text-xs text-[#507382]">Clear these quickly to protect your working capital and eliminate food waste</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nearExpiryItems.length === 0 ? (
            <div className="col-span-3 py-8 text-center text-xs text-[#507382] bg-white rounded-2xl border border-[#B8D4DE]">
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
                  onClick={() => setSelectedItem(item)}
                  className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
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
              Dead & Overstock Clearance (Free Up Cash Flow)
            </h3>
            <p className="text-xs text-[#507382]">Slow-moving inventory with &gt; 30 days of supply tying up shelf space</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {overstockItems.length === 0 ? (
            <div className="col-span-3 py-8 text-center text-xs text-[#507382] bg-white rounded-2xl border border-[#B8D4DE]">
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
                  onClick={() => setSelectedItem(item)}
                  className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Launch Promo Studio</span>
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Unified Promo Studio Modal */}
      {selectedItem && (
        <PromoStudioModal
          item={selectedItem}
          storeProfile={storeProfile}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};
