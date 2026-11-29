import React from 'react';
import { InventoryItem } from '../types';
import { formatINR } from '../utils/inventoryEngine';
import { Sparkles, AlertCircle, Clock, ArchiveX, ShieldCheck, ArrowUpDown } from 'lucide-react';

interface TriageTableProps {
  items: InventoryItem[];
  selectedFilter: string | null;
  setSelectedFilter: (filter: 'all' | 'near-expiry' | 'overstock' | 'stockout' | 'healthy' | null) => void;
  onSelectItemForPromo: (item: InventoryItem) => void;
  searchQuery: string;
}

export const TriageTable: React.FC<TriageTableProps> = ({
  items,
  selectedFilter,
  setSelectedFilter,
  onSelectItemForPromo,
  searchQuery
}) => {
  const [sortField, setSortField] = React.useState<'riskValue' | 'currentStock' | 'daysToExpiry' | 'name'>('riskValue');
  const [sortAsc, setSortAsc] = React.useState(false);

  // Filter items
  const filteredItems = items.filter(it => {
    // Search match
    const term = searchQuery.toLowerCase().trim();
    const matchesSearch = !term || 
      (it.name && it.name.toLowerCase().includes(term)) ||
      (it.sku && it.sku.toLowerCase().includes(term)) ||
      (it.category && it.category.toLowerCase().includes(term)) ||
      (it.barcode && it.barcode.toLowerCase().includes(term));

    if (!matchesSearch) return false;

    // Filter status match
    if (!selectedFilter || selectedFilter === 'all') return true;
    return it.status === selectedFilter;
  });

  // Sort
  const sortedItems = [...filteredItems].sort((a, b) => {
    let comparison = 0;
    if (sortField === 'riskValue') comparison = (b.riskValue || 0) - (a.riskValue || 0);
    if (sortField === 'currentStock') comparison = (b.currentStock || b.quantity || 0) - (a.currentStock || a.quantity || 0);
    if (sortField === 'daysToExpiry') comparison = (a.daysToExpiry ?? 999) - (b.daysToExpiry ?? 999);
    if (sortField === 'name') comparison = (a.name || '').localeCompare(b.name || '');
    return sortAsc ? -comparison : comparison;
  });

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const getStatusBadge = (status: InventoryItem['status']) => {
    switch (status) {
      case 'near-expiry':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B36841] bg-[#FBF0EA] border border-[#D99B78]/50 px-2.5 py-0.5 rounded-full">
            <Clock className="w-3 h-3" /> Near-Expiry
          </span>
        );
      case 'overstock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#213D48] bg-[#DCE8EE] border border-[#B8D4DE] px-2.5 py-0.5 rounded-full">
            <ArchiveX className="w-3 h-3" /> Dead Stock
          </span>
        );
      case 'stockout':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#BA4931] bg-[#FCEEEA] border border-[#D9826C]/50 px-2.5 py-0.5 rounded-full">
            <AlertCircle className="w-3 h-3" /> Stockout Alert
          </span>
        );
      case 'healthy':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-[#E2F1EE] border border-emerald-300 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3 text-emerald-700" /> Healthy
          </span>
        );
    }
  };

  return (
    <section aria-labelledby="triage-table-heading" className="bg-white rounded-2xl border border-[#B8D4DE] shadow-sm overflow-hidden mb-8">
      {/* Table Header Controls */}
      <div className="p-4 sm:p-5 border-b border-[#B8D4DE]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 id="triage-table-heading" className="text-lg font-bold text-[#162B33] flex items-center gap-2">
            <span>Inventory Triage & Action Table</span>
            <span className="text-xs font-semibold bg-[#E4EFF3] text-[#213D48] px-2.5 py-0.5 rounded-full">
              {sortedItems.length} Products
            </span>
          </h3>
          <p className="text-xs text-[#507382]">
            Automated recommendations based on shelf life, sales velocity, and inventory cover
          </p>
        </div>

        {/* 5 Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="group" aria-label="Status Filters">
          {[
            { key: 'all', label: 'All Items' },
            { key: 'near-expiry', label: 'Near-Expiry' },
            { key: 'overstock', label: 'Dead Stock' },
            { key: 'stockout', label: 'Stockout Alerts' },
            { key: 'healthy', label: 'Healthy' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSelectedFilter(selectedFilter === key ? null : (key as any))}
              aria-pressed={selectedFilter === key || (!selectedFilter && key === 'all')}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
                (selectedFilter === key || (!selectedFilter && key === 'all'))
                  ? 'bg-[#213D48] text-white shadow-sm'
                  : 'bg-[#E4EFF3] text-[#162B33] hover:bg-[#DCEEF3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table Canvas */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs" aria-label="Inventory Action Table">
          <thead className="bg-[#E4EFF3]/60 text-[#162B33] border-b border-[#B8D4DE]/60 select-none">
            <tr>
              <th 
                scope="col" 
                className="py-3 px-4 font-bold cursor-pointer hover:bg-[#E4EFF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48]" 
                onClick={() => toggleSort('name')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleSort('name')}
                tabIndex={0}
                role="button"
                aria-label="Sort by product name"
              >
                <div className="flex items-center gap-1">
                  <span>Product / Barcode</span>
                  <ArrowUpDown className="w-3 h-3 text-[#507382]" />
                </div>
              </th>
              <th scope="col" className="py-3 px-3 font-bold">Category</th>
              <th 
                scope="col" 
                className="py-3 px-3 font-bold cursor-pointer hover:bg-[#E4EFF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48]" 
                onClick={() => toggleSort('currentStock')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleSort('currentStock')}
                tabIndex={0}
                role="button"
                aria-label="Sort by stock quantity"
              >
                <div className="flex items-center gap-1">
                  <span>Stock / Velocity</span>
                  <ArrowUpDown className="w-3 h-3 text-[#507382]" />
                </div>
              </th>
              <th 
                scope="col" 
                className="py-3 px-3 font-bold cursor-pointer hover:bg-[#E4EFF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48]" 
                onClick={() => toggleSort('daysToExpiry')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleSort('daysToExpiry')}
                tabIndex={0}
                role="button"
                aria-label="Sort by expiry days"
              >
                <div className="flex items-center gap-1">
                  <span>Expiry / Days</span>
                  <ArrowUpDown className="w-3 h-3 text-[#507382]" />
                </div>
              </th>
              <th scope="col" className="py-3 px-3 font-bold">Triage Status & Reason</th>
              <th 
                scope="col" 
                className="py-3 px-3 font-bold text-right cursor-pointer hover:bg-[#E4EFF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48]" 
                onClick={() => toggleSort('riskValue')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleSort('riskValue')}
                tabIndex={0}
                role="button"
                aria-label="Sort by value at risk"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Value at Risk</span>
                  <ArrowUpDown className="w-3 h-3 text-[#507382]" />
                </div>
              </th>
              <th scope="col" className="py-3 px-4 font-bold text-center">Smart Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#B8D4DE]/40">
            {sortedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[#507382]">
                  <p className="text-sm font-semibold">No inventory items matched your criteria.</p>
                  <p className="text-xs mt-1">Try clearing your search query or switching filters.</p>
                </td>
              </tr>
            ) : (
              sortedItems.map((item) => {
                const stockQty = item.currentStock ?? item.quantity ?? 0;
                const unitPrice = item.unitPrice ?? item.unit_price ?? item.sellingPrice ?? 0;
                const velocity = item.dailySalesVelocity ?? item.daily_sales_velocity ?? item.salesVelocityPerDay ?? 1;
                const daysRemaining = (item as any).daysOfStockRemaining ?? item.estimatedDaysToStockout ?? 0;
                const riskVal = item.riskValue || (item.status === 'near-expiry' || item.status === 'overstock' ? stockQty * unitPrice : 0);

                return (
                  <tr
                    key={item.id || item.barcode}
                    onClick={() => onSelectItemForPromo(item)}
                    className="hover:bg-[#F3F8FA] cursor-pointer transition-colors group"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#162B33] text-sm group-hover:text-[#213D48]">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#507382] font-mono">
                        {item.barcode || item.sku}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[#162B33] font-medium bg-[#E4EFF3] px-2 py-0.5 rounded text-[11px]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#162B33]">
                        {stockQty} units
                      </div>
                      <div className="text-[10px] text-[#507382]">
                        {velocity}/day • {daysRemaining}d cover
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className={`font-semibold ${(item.daysToExpiry ?? 99) <= 5 ? 'text-[#B36841]' : 'text-[#162B33]'}`}>
                        {item.expiryDate || item.expiry_date}
                      </div>
                      <div className="text-[10px] text-[#507382]">
                        {(item.daysToExpiry ?? 99) > 0 ? `${item.daysToExpiry} days left` : 'Expired'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="mb-1">{getStatusBadge(item.status)}</div>
                      <div className="text-[10px] text-[#507382] max-w-xs leading-tight">
                        {(item as any).triageReason || 'Healthy stock turnover.'}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="font-black text-[#162B33] text-sm">
                        {riskVal > 0 ? formatINR(riskVal) : '₹0'}
                      </div>
                      <div className="text-[10px] text-[#507382]">
                        Price: ₹{unitPrice}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectItemForPromo(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#DCEEF3] hover:bg-[#213D48] text-[#1A333E] hover:text-white border border-[#B8D4DE] transition-all duration-150 shadow-sm"
                        aria-label={`Generate Promo for ${item.name}`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#D99B78] group-hover:text-amber-300" />
                        <span>Generate Promo</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
