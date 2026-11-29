import React from 'react';
import { Package, Clock, ArchiveX, AlertTriangle } from 'lucide-react';
import { InventoryItem } from '../types';
import { formatINR } from '../utils/inventoryEngine';

interface OverviewCardsProps {
  items: InventoryItem[];
  selectedFilter: string | null;
  setSelectedFilter: (filter: 'all' | 'near-expiry' | 'overstock' | 'stockout' | null) => void;
}

export const OverviewCards: React.FC<OverviewCardsProps> = ({
  items,
  selectedFilter,
  setSelectedFilter
}) => {
  const totalSkus = items.length;
  const nearExpiryItems = items.filter(it => it.status === 'near-expiry');
  const overstockItems = items.filter(it => it.status === 'overstock');
  const stockoutItems = items.filter(it => it.status === 'stockout');

  const nearExpiryRiskValue = nearExpiryItems.reduce((acc, it) => acc + it.riskValue, 0);
  const overstockRiskValue = overstockItems.reduce((acc, it) => acc + it.riskValue, 0);

  return (
    <section aria-labelledby="overview-heading" className="mb-6">
      <h3 id="overview-heading" className="text-xs font-bold uppercase tracking-wider text-[#507382] mb-3">
        Over View
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Products */}
        <div
          onClick={() => setSelectedFilter(selectedFilter === 'all' ? null : 'all')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedFilter(selectedFilter === 'all' ? null : 'all')}
          className={`cursor-pointer bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
            selectedFilter === 'all' ? 'ring-2 ring-[#213D48] border-transparent' : 'border-[#B8D4DE]'
          }`}
          role="button"
          tabIndex={0}
          aria-label="Filter by Total Products"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#E2F1EE] flex items-center justify-center text-[#213D48] shadow-inner flex-shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#162B33] leading-none">
                {totalSkus}
              </p>
              <p className="text-xs text-[#507382] font-semibold mt-1">Total Products</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            Catalog Active
          </span>
        </div>

        {/* Card 2: Near-Expiry Risk */}
        <div
          onClick={() => setSelectedFilter(selectedFilter === 'near-expiry' ? null : 'near-expiry')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedFilter(selectedFilter === 'near-expiry' ? null : 'near-expiry')}
          className={`cursor-pointer bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B78] ${
            selectedFilter === 'near-expiry' ? 'ring-2 ring-[#D99B78]' : 'border-[#D99B78]/70 hover:border-[#D99B78]'
          }`}
          role="button"
          tabIndex={0}
          aria-label="Filter by Near Expiry Risk"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FBF0EA] border border-[#D99B78]/40 flex items-center justify-center text-[#B36841] shadow-inner flex-shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#B36841] leading-none">
                {nearExpiryItems.length}
              </p>
              <p className="text-xs text-[#507382] font-semibold mt-1">Near-Expiry Risk</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#B36841] bg-[#FBF0EA] px-2 py-0.5 rounded-full border border-[#D99B78]/50 block">
              {formatINR(nearExpiryRiskValue)}
            </span>
            <span className="text-[9px] text-[#507382] font-medium mt-0.5 block">at risk</span>
          </div>
        </div>

        {/* Card 3: Dead / Overstock Items */}
        <div
          onClick={() => setSelectedFilter(selectedFilter === 'overstock' ? null : 'overstock')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedFilter(selectedFilter === 'overstock' ? null : 'overstock')}
          className={`cursor-pointer bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#507382] ${
            selectedFilter === 'overstock' ? 'ring-2 ring-[#507382]' : 'border-[#B8D4DE]'
          }`}
          role="button"
          tabIndex={0}
          aria-label="Filter by Overstock Items"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#DCE8EE] flex items-center justify-center text-[#213D48] shadow-inner flex-shrink-0">
              <ArchiveX className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#162B33] leading-none">
                {overstockItems.length}
              </p>
              <p className="text-xs text-[#507382] font-semibold mt-1">Dead / Overstock</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#213D48] bg-[#DCE8EE] px-2 py-0.5 rounded-full border border-[#B8D4DE]">
              {formatINR(overstockRiskValue)}
            </span>
            <span className="text-[9px] text-[#507382] font-medium mt-0.5 block">tied up</span>
          </div>
        </div>

        {/* Card 4: Stockout Alerts */}
        <div
          onClick={() => setSelectedFilter(selectedFilter === 'stockout' ? null : 'stockout')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedFilter(selectedFilter === 'stockout' ? null : 'stockout')}
          className={`cursor-pointer bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9826C] ${
            selectedFilter === 'stockout' ? 'ring-2 ring-[#D9826C]' : 'border-[#D9826C]/70 hover:border-[#D9826C]'
          }`}
          role="button"
          tabIndex={0}
          aria-label="Filter by Stockout Alerts"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FCEEEA] border border-[#D9826C]/40 flex items-center justify-center text-[#BA4931] shadow-inner flex-shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#BA4931] leading-none">
                {stockoutItems.length}
              </p>
              <p className="text-xs text-[#507382] font-semibold mt-1">Stockout Alerts</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#BA4931] bg-[#FCEEEA] px-2 py-0.5 rounded-full border border-[#D9826C]/50">
            Reorder Now
          </span>
        </div>
      </div>
    </section>
  );
};
