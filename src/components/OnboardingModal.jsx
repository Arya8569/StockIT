import React, { useState, useRef } from 'react';
import { 
  Store, 
  Phone, 
  MapPin, 
  UploadCloud, 
  Database, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';
import { parseAndValidateCSV } from '../utils/triageEngine';

export const OnboardingModal = ({
  initialProfile,
  onComplete
}) => {
  const [shopName, setShopName] = useState(initialProfile?.name || 'Sharma Kirana & General Store');
  const [phone, setPhone] = useState(initialProfile?.phone || '+91 98765 43210');
  const [locality, setLocality] = useState(initialProfile?.locality || 'Main Market, Sector 14, Gurugram');
  const [selectedOption, setSelectedOption] = useState('sample'); // 'sample' | 'custom_csv'
  const [samplePreset, setSamplePreset] = useState('kirana'); // 'kirana' | 'pharmacy'
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parsedItems, setParsedItems] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (content) {
        const { items, errors } = parseAndValidateCSV(content);
        if (items.length > 0) {
          setParsedItems(items);
          if (errors.length > 0) {
            setUploadError(`Parsed ${items.length} SKUs (${errors.length} malformed rows skipped).`);
          }
        } else {
          setUploadError(errors[0] || 'No valid products found in this CSV.');
          setParsedItems(null);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!shopName.trim()) return;

    const profile = {
      name: shopName.trim(),
      subtitle: 'Local Commerce Hub',
      locality: locality.trim(),
      phone: phone.trim(),
      upiId: `${shopName.toLowerCase().replace(/[^a-z0-9]/g, '')}@upi`
    };

    onComplete({
      profile,
      inventoryMode: selectedOption,
      samplePreset: selectedOption === 'sample' ? samplePreset : null,
      customItems: selectedOption === 'custom_csv' ? parsedItems : null
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#162B33]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#B8D4DE] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col animate-fade-in">
        {/* Header Banner */}
        <div className="bg-[#213D48] text-white p-6 sm:p-7 relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[#DCEEF3] text-[#213D48] flex items-center justify-center font-black text-xl shadow-md">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="onboarding-modal-title" className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Welcome to StockIt!
                </h3>
                <span className="text-[10px] font-bold bg-[#DCEEF3]/20 text-[#DCEEF3] px-2 py-0.5 rounded-full uppercase">
                  AI Retail OS
                </span>
              </div>
              <p className="text-xs text-[#DCEEF3]/80 mt-0.5">
                Set up your neighborhood store profile and choose your initial inventory
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* Section 1: Shopkeeper Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#507382] flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[#213D48]" />
              1. Store Profile Details
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Shop Name */}
              <div className="sm:col-span-2">
                <label htmlFor="onboarding-shop-name" className="text-xs font-bold text-[#162B33] block mb-1">
                  Shop Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-[#507382] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="onboarding-shop-name"
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Sharma Kirana & General Store"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#F3F8FA] text-[#162B33] rounded-xl border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 font-medium"
                  />
                </div>
              </div>

              {/* Phone / WhatsApp */}
              <div>
                <label htmlFor="onboarding-phone" className="text-xs font-bold text-[#162B33] block mb-1">
                  WhatsApp / Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#507382] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="onboarding-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#F3F8FA] text-[#162B33] rounded-xl border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 font-medium"
                  />
                </div>
              </div>

              {/* Locality */}
              <div>
                <label htmlFor="onboarding-locality" className="text-xs font-bold text-[#162B33] block mb-1">
                  Colony / Sector / Locality
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#507382] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="onboarding-locality"
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Main Market, Sector 14"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#F3F8FA] text-[#162B33] rounded-xl border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Choose Initial Inventory Data */}
          <div className="space-y-3 pt-3 border-t border-[#B8D4DE]/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#507382] flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#213D48]" />
              2. How would you like to start your inventory?
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Option A: Use StockIt Realistic Sample Database */}
              <div
                onClick={() => setSelectedOption('sample')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedOption('sample')}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-150 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
                  selectedOption === 'sample'
                    ? 'border-[#213D48] bg-[#F3F8FA] ring-2 ring-[#213D48] shadow-sm'
                    : 'border-[#B8D4DE] hover:border-[#507382] bg-white'
                }`}
                role="button"
                tabIndex={0}
                aria-label="Use ready sample database"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-[#E2F1EE] text-[#213D48] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#D99B78]" />
                  </div>
                  {selectedOption === 'sample' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <h5 className="font-bold text-xs text-[#162B33]">
                  Use Ready Sample Database
                </h5>
                <p className="text-[11px] text-[#507382] mt-1 leading-snug">
                  15 realistic grocery products pre-configured with Near-Expiry, Overstock, and Stockout alerts.
                </p>

                {/* Sub-selector for Preset */}
                {selectedOption === 'sample' && (
                  <div className="mt-3 pt-2 border-t border-[#B8D4DE]/50 flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSamplePreset('kirana')}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                        samplePreset === 'kirana'
                          ? 'bg-[#213D48] text-white'
                          : 'bg-white text-[#507382] border border-[#B8D4DE]'
                      }`}
                    >
                      Kirana & Bakery
                    </button>
                    <button
                      type="button"
                      onClick={() => setSamplePreset('pharmacy')}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                        samplePreset === 'pharmacy'
                          ? 'bg-[#213D48] text-white'
                          : 'bg-white text-[#507382] border border-[#B8D4DE]'
                      }`}
                    >
                      Pharmacy
                    </button>
                  </div>
                )}
              </div>

              {/* Option B: Upload Own Inventory CSV */}
              <div
                onClick={() => setSelectedOption('custom_csv')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedOption('custom_csv')}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-150 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48] ${
                  selectedOption === 'custom_csv'
                    ? 'border-[#213D48] bg-[#F3F8FA] ring-2 ring-[#213D48] shadow-sm'
                    : 'border-[#B8D4DE] hover:border-[#507382] bg-white'
                }`}
                role="button"
                tabIndex={0}
                aria-label="Upload my store's custom CSV"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-[#E4EFF3] text-[#213D48] flex items-center justify-center">
                    <FileSpreadsheet className="w-4 h-4 text-[#213D48]" />
                  </div>
                  {selectedOption === 'custom_csv' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <h5 className="font-bold text-xs text-[#162B33]">
                  Upload My Store's CSV
                </h5>
                <p className="text-[11px] text-[#507382] mt-1 leading-snug">
                  Import your custom spreadsheet (Name, Barcode, Stock, Price, Expiry).
                </p>

                {selectedOption === 'custom_csv' && (
                  <div className="mt-3 pt-2 border-t border-[#B8D4DE]/50" onClick={e => e.stopPropagation()}>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".csv"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full text-center py-1.5 px-3 rounded-xl bg-white border border-[#B8D4DE] text-[11px] font-bold text-[#213D48] hover:bg-[#E4EFF3] flex items-center justify-center gap-1.5"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-[#507382]" />
                      <span>{uploadedFile ? uploadedFile.name : 'Select .CSV File'}</span>
                    </button>

                    {parsedItems && (
                      <p className="text-[10px] text-emerald-700 font-bold mt-1 text-center">
                        ✓ Ready to load {parsedItems.length} products
                      </p>
                    )}
                    {uploadError && (
                      <p className="text-[10px] text-amber-700 mt-1 text-center">
                        {uploadError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={selectedOption === 'custom_csv' && (!parsedItems || parsedItems.length === 0)}
              className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-150 ${
                selectedOption === 'custom_csv' && (!parsedItems || parsedItems.length === 0)
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-[#213D48] hover:bg-[#162B33] text-white hover:shadow-lg'
              }`}
            >
              <span>Launch My Store Cockpit</span>
              <ArrowRight className="w-4 h-4 text-[#DCEEF3]" />
            </button>
            <p className="text-center text-[10px] text-[#507382] mt-2">
              You can change shop details and load different catalogs anytime from the dashboard.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
