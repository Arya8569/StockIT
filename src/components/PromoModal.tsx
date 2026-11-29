import React, { useState } from 'react';
import { InventoryItem, PromoTemplate, StoreProfile } from '../types';
import { generatePromosForItem } from '../utils/promoEngine';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  Sparkles, 
  Percent
} from 'lucide-react';

interface PromoModalProps {
  item: InventoryItem;
  store: StoreProfile;
  onClose: () => void;
}

export const PromoModal: React.FC<PromoModalProps> = ({
  item,
  store,
  onClose
}) => {
  const [promos, setPromos] = useState<PromoTemplate[]>(() => generatePromosForItem(item, store));
  const [selectedPromoIndex, setSelectedPromoIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'hinglish' | 'english' | 'poster'>('whatsapp');
  const [customDiscount, setCustomDiscount] = useState<number>(promos[0]?.suggestedDiscountPercent || 25);
  const [copied, setCopied] = useState(false);

  const currentPromo = promos[selectedPromoIndex] || promos[0];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = (message: string) => {
    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handleDiscountChange = (newDiscount: number) => {
    setCustomDiscount(newDiscount);
    // Regenerate tailored messages with updated discount
    const modifiedItem = { ...item, sellingPrice: item.sellingPrice };
    const regenerated = generatePromosForItem(modifiedItem, store).map(p => ({
      ...p,
      suggestedDiscountPercent: newDiscount,
      hinglishCopy: p.hinglishCopy.replace(/flat \d+%/g, `flat ${newDiscount}%`),
      whatsappMessage: p.whatsappMessage.replace(/\(\d+% OFF\)/g, `(${newDiscount}% OFF)`).replace(/₹\d+/g, (match) => {
        if (match === `₹${item.sellingPrice}`) return match;
        const discPrice = Math.round(item.sellingPrice * (1 - newDiscount / 100));
        return `₹${discPrice}`;
      })
    }));
    setPromos(regenerated);
  };

  const discountedPrice = Math.round(item.sellingPrice * (1 - customDiscount / 100));

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#162B33]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#B8D4DE] shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#213D48] text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DCEEF3] text-[#213D48] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#D99B78]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="promo-modal-title" className="text-base font-bold text-white">
                  Hyperlocal AI Promo Studio
                </h3>
                <span className="text-[10px] font-bold bg-[#DCEEF3]/20 text-[#DCEEF3] px-2 py-0.5 rounded-full uppercase">
                  {item.status.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-[#DCEEF3]/80">
                Targeted for {item.name} (Current Stock: {item.currentStock} units)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Strategy Selection Cards */}
          <div>
            <label className="text-xs font-bold text-[#507382] uppercase tracking-wider block mb-2.5">
              Select Promotion Strategy
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {promos.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPromoIndex(idx)}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    selectedPromoIndex === idx
                      ? 'border-[#213D48] bg-[#F3F8FA] ring-2 ring-[#213D48]'
                      : 'border-[#B8D4DE] hover:border-[#507382] bg-white'
                  }`}
                  role="button"
                  tabIndex={0}
                >
                  <div className="font-bold text-sm text-[#162B33] mb-1">{p.title}</div>
                  <div className="text-[11px] text-[#507382] mb-2">{p.tagline}</div>
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-[#213D48] bg-[#DCEEF3] px-2 py-0.5 rounded-full">
                      {p.targetAudience}
                    </span>
                    <span className="text-amber-800 font-bold">
                      {p.suggestedDiscountPercent}% OFF
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing & Discount Tuner */}
          <div className="bg-[#E4EFF3]/60 rounded-2xl p-4 border border-[#B8D4DE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#162B33] flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-[#507382]" />
                Interactive Discount Tuner
              </span>
              <p className="text-[11px] text-[#507382]">
                Original MRP: <span className="line-through">₹{item.sellingPrice}</span> &rarr; Offer Price: <span className="font-bold text-emerald-800">₹{discountedPrice}</span> (Cost: ₹{item.costPrice})
              </p>
            </div>

            <div className="flex items-center gap-3">
              {[15, 20, 25, 30, 40].map((disc) => (
                <button
                  key={disc}
                  onClick={() => handleDiscountChange(disc)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                    customDiscount === disc
                      ? 'bg-[#213D48] text-white shadow'
                      : 'bg-white text-[#162B33] border border-[#B8D4DE] hover:bg-slate-50'
                  }`}
                >
                  {disc}%
                </button>
              ))}
            </div>
          </div>

          {/* Copy & Channel Formats */}
          <div>
            <div className="flex items-center justify-between border-b border-[#B8D4DE]/60 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('whatsapp')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                    activeTab === 'whatsapp'
                      ? 'bg-[#213D48] text-white'
                      : 'text-[#507382] hover:text-[#162B33]'
                  }`}
                >
                  💬 WhatsApp Blast (Ready to Send)
                </button>
                <button
                  onClick={() => setActiveTab('hinglish')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                    activeTab === 'hinglish'
                      ? 'bg-[#213D48] text-white'
                      : 'text-[#507382] hover:text-[#162B33]'
                  }`}
                >
                  🇮🇳 Hinglish Copy
                </button>
                <button
                  onClick={() => setActiveTab('poster')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                    activeTab === 'poster'
                      ? 'bg-[#213D48] text-white'
                      : 'text-[#507382] hover:text-[#162B33]'
                  }`}
                >
                  🪧 Counter Poster Card
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const text = activeTab === 'whatsapp' ? currentPromo.whatsappMessage : currentPromo.hinglishCopy;
                    handleCopy(text);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-[#213D48] bg-[#DCEEF3] hover:bg-[#B8D4DE] px-3 py-1.5 rounded-full border border-[#B8D4DE] transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Text'}</span>
                </button>

                <button
                  onClick={() => handleShareWhatsApp(currentPromo.whatsappMessage)}
                  className="flex items-center gap-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-full shadow-sm transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Send to WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Tab Contents */}
            {activeTab === 'whatsapp' && (
              <div className="bg-[#EBF7F2] border border-emerald-300 rounded-2xl p-4 font-sans text-xs text-[#162B33] whitespace-pre-wrap leading-relaxed shadow-inner">
                {currentPromo.whatsappMessage}
              </div>
            )}

            {activeTab === 'hinglish' && (
              <div className="bg-[#F8FAFC] border border-[#B8D4DE] rounded-2xl p-4 space-y-3">
                <div>
                  <span className="text-[10px] font-bold text-[#507382] uppercase">Hindi Headline:</span>
                  <p className="text-sm font-bold text-[#162B33]">{currentPromo.hindiHeadline}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#507382] uppercase">Hinglish Message Copy:</span>
                  <p className="text-xs text-[#162B33] leading-relaxed">{currentPromo.hinglishCopy}</p>
                </div>
              </div>
            )}

            {activeTab === 'poster' && (
              <div className="border-4 border-[#213D48] bg-amber-50/40 rounded-2xl p-6 text-center max-w-md mx-auto shadow-md">
                <div className="text-xs font-black uppercase tracking-widest text-[#213D48] mb-1">
                  {store.name}
                </div>
                <div className="text-[10px] text-[#507382] mb-3">📍 {store.locality}</div>
                <div className="inline-block bg-[#D9826C] text-white font-black text-sm px-4 py-1 rounded-full uppercase tracking-wider mb-2">
                  SPECIAL DISCOUNT DEAL
                </div>
                <h4 className="text-xl font-black text-[#162B33] mb-1">{item.name}</h4>
                <div className="flex items-center justify-center gap-3 my-3">
                  <span className="text-base text-[#507382] line-through">MRP ₹{item.sellingPrice}</span>
                  <span className="text-3xl font-black text-emerald-800">₹{discountedPrice}</span>
                </div>
                <div className="text-xs font-bold text-amber-900 bg-amber-100 py-1 px-3 rounded-lg inline-block">
                  FLAT {customDiscount}% OFF • LIMITED QUANTITY
                </div>
                <div className="mt-4 pt-3 border-t border-[#213D48]/20 flex items-center justify-center gap-4 text-[10px] text-[#507382]">
                  <span>Scan & Pay via UPI</span>
                  <span>Call: {store.phone}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#E4EFF3]/60 px-6 py-3 border-t border-[#B8D4DE] flex items-center justify-between text-xs text-[#507382]">
          <span>⚡ Local store customer promos generate 3.4x faster clearance in Kiranas</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full font-bold bg-[#213D48] text-white hover:bg-[#162B33] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
