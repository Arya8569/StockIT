import React, { useRef } from 'react';
import { Search, PlusCircle, Download, Sparkles } from 'lucide-react';
import { generateSampleCSVContent } from '../utils/triageEngine';
import { getKiranaBakeryPreset, getPharmacyPreset } from '../data/sampleInventory';

interface HeaderBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenPromoStudio: () => void;
  activePreset?: 'kirana' | 'pharmacy';
  activeTab?: 'dashboard' | 'inventory' | 'promo' | 'pos';
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  searchQuery,
  setSearchQuery,
  onFileUpload,
  onOpenPromoStudio,
  activePreset = 'kirana',
  activeTab = 'dashboard'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadSampleCSV = () => {
    const sampleItems = activePreset === 'pharmacy' ? getPharmacyPreset() : getKiranaBakeryPreset();
    const csvContent = generateSampleCSVContent(sampleItems);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `StockIt_Sample_Inventory_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-[#162B33] tracking-tight">
          Welcome, Merchant!
        </h2>
        <p className="text-xs text-[#507382] font-medium mt-0.5">
          Real-time hyper-local inventory health & instant smart customer promos
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
        {/* Global Search Bar (hidden on Billing Counter to prevent duplicate search bars) */}
        {activeTab !== 'pos' && (
          <div className="relative w-full sm:w-auto">
            <label htmlFor="search-input" className="sr-only">Search item, barcode, or category</label>
            <Search className="w-4 h-4 text-[#507382] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-input"
              type="text"
              placeholder={activeTab === 'promo' ? "Search product for promo..." : "Search product, barcode, or category..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-72 pl-9 pr-4 py-2 text-xs bg-white text-[#162B33] rounded-full border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 shadow-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#507382] hover:text-[#162B33]"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* AI Promo Studio Quick Launch (hidden when already on Promo tab) */}
        {activeTab !== 'promo' && (
          <button
            onClick={onOpenPromoStudio}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-white text-[#213D48] border border-[#B8D4DE] hover:bg-[#E4EFF3] transition-colors shadow-sm"
            title="Open AI Promo Studio"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
            <span>Promo Studio</span>
          </button>
        )}

        {/* Download Sample CSV */}
        <button
          onClick={handleDownloadSampleCSV}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full bg-white hover:bg-[#E4EFF3] text-[#213D48] border border-[#B8D4DE] shadow-sm transition-all"
          title="Download Sample CSV Template"
        >
          <Download className="w-3.5 h-3.5 text-[#507382]" />
          <span>Download Sample CSV</span>
        </button>

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileUpload}
          accept=".csv"
          className="hidden"
          aria-label="Upload CSV File"
        />

        {/* Primary Upload Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full bg-[#213D48] hover:bg-[#162B33] text-white shadow-sm hover:shadow transition-all duration-150"
          aria-label="Upload Inventory CSV"
        >
          <PlusCircle className="w-4 h-4 text-[#DCEEF3]" />
          <span>Upload Inventory CSV</span>
        </button>
      </div>
    </header>
  );
};
