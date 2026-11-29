import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  Sparkles, 
  Printer, 
  Download, 
  Tag, 
  Clock, 
  Store, 
  Percent, 
  Languages, 
  Zap,
  Wand2,
  RefreshCw
} from 'lucide-react';
import { 
  generatePromoCopy, 
  generateGeminiPosterDesign, 
  buildFallbackPosterDesign 
} from '../services/promoService';

export const PromoStudioModal = ({
  item,
  storeProfile,
  onClose
}) => {
  if (!item) return null;

  const originalPrice = Number(item.unitPrice || item.unit_price || item.sellingPrice || 50);
  const initialDiscount = item.recommendedDiscount || (item.status === 'near-expiry' ? 30 : 20);

  const [discountPercent, setDiscountPercent] = useState(initialDiscount);
  const [language, setLanguage] = useState('Hinglish');
  const [urgency, setUrgency] = useState('Valid till 8 PM today');
  const [copyText, setCopyText] = useState('');
  const [isCopyLoading, setIsCopyLoading] = useState(false);
  const [isPosterLoading, setIsPosterLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copySource, setCopySource] = useState('fallback');
  const [copyLatency, setCopyLatency] = useState(null);

  // Gemini visual design state (multilingual)
  const [posterDesign, setPosterDesign] = useState(() => buildFallbackPosterDesign({
    itemName: item.name,
    discountPercent: initialDiscount,
    status: item.status,
    language,
    urgency,
    storeName: storeProfile?.name,
    locality: storeProfile?.locality
  }));
  const [posterSource, setPosterSource] = useState('fallback');

  const posterRef = useRef(null);
  const discountedPrice = Math.round(originalPrice * (1 - discountPercent / 100));

  const isMarathi = language === 'Marathi';

  // 1. Generate text copy via ultra-fast Groq
  useEffect(() => {
    let isMounted = true;
    const fetchCopy = async () => {
      setIsCopyLoading(true);
      const params = {
        itemName: item.name,
        originalPrice,
        discountedPrice,
        discountPercent,
        status: item.status,
        language,
        urgency,
        storeName: storeProfile?.name || 'Sharma Kirana & General Store',
        locality: storeProfile?.locality || 'Sector 14',
        phone: storeProfile?.phone || '+91 98765 43210'
      };

      const result = await generatePromoCopy(params);
      if (isMounted) {
        setCopyText(result.copy);
        setCopySource(result.source);
        setCopyLatency(result.latencyMs || null);
        setIsCopyLoading(false);
      }
    };

    fetchCopy();
    return () => { isMounted = false; };
  }, [item.name, originalPrice, discountedPrice, discountPercent, language, urgency, storeProfile]);

  // 2. Generate poster design concept with Gemini (re-triggers whenever language changes!)
  const handleRegenerateGeminiPoster = async () => {
    setIsPosterLoading(true);
    const params = {
      itemName: item.name,
      category: item.category || 'Grocery',
      originalPrice,
      discountedPrice,
      discountPercent,
      status: item.status,
      language,
      storeName: storeProfile?.name || 'Sharma Kirana & General Store',
      locality: storeProfile?.locality || 'Sector 14',
      urgency
    };

    const res = await generateGeminiPosterDesign(params);
    if (res?.design) {
      setPosterDesign(res.design);
      setPosterSource(res.source);
    }
    setIsPosterLoading(false);
  };

  // Re-run Gemini poster whenever language, item, discount, or urgency changes
  useEffect(() => {
    handleRegenerateGeminiPoster();
  }, [item.name, discountPercent, urgency, language]);

  // Copy to clipboard
  const handleCopy = () => {
    if (!copyText) return;
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Share on WhatsApp with proper UTF-8 emoji encoding
  const handleShareWhatsApp = () => {
    if (!copyText) return;
    const cleanText = copyText.normalize('NFC');
    const encoded = encodeURIComponent(cleanText);
    const url = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Print shelf poster
  const handlePrintPoster = () => {
    window.print();
  };

  // HTML5 Canvas Export for Poster PNG using Gemini multilingual design tokens
  const handleDownloadPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accent = posterDesign.accentColor || '#D9826C';
    const headerBg = posterDesign.headerBgColor || '#213D48';

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Decorative Outer Border
    ctx.strokeStyle = headerBg;
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Top Header Banner
    ctx.fillStyle = headerBg;
    ctx.fillRect(16, 16, canvas.width - 32, 110);

    // Store Name & Subtitle
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText((storeProfile?.name || 'Sharma Kirana & General Store').toUpperCase(), canvas.width / 2, 60);

    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#DCEEF3';
    ctx.fillText(`${storeProfile?.subtitle || 'Local Commerce Hub'} • ${storeProfile?.locality || 'Sector 14'}`, canvas.width / 2, 90);

    // Promo Badge (from Gemini in Marathi/English)
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 160, 150, 320, 42, 21);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(posterDesign.catchyHeadline || (isMarathi ? 'विशेष धमाका ऑफर' : 'SPECIAL NEIGHBORHOOD DEAL'), canvas.width / 2, 177);

    // Product Name
    ctx.fillStyle = '#162B33';
    ctx.font = 'bold 26px system-ui, sans-serif';
    const words = item.name.split(' ');
    let line1 = words.slice(0, 4).join(' ');
    let line2 = words.slice(4).join(' ');
    ctx.fillText(line1, canvas.width / 2, 245);
    if (line2) {
      ctx.fillText(line2, canvas.width / 2, 280);
    }

    // Sub-headline (from Gemini in Marathi/English)
    ctx.fillStyle = '#507382';
    ctx.font = 'italic 13px system-ui, sans-serif';
    ctx.fillText(posterDesign.subHeadline || (isMarathi ? '१००% खात्रीशीर ताजा माल • गावात सर्वात स्वस्त' : 'Guaranteed Fresh • Unbeatable Neighborhood Price'), canvas.width / 2, line2 ? 310 : 275);

    // Pricing Card Area
    const boxY = line2 ? 335 : 305;
    ctx.fillStyle = '#F3F8FA';
    ctx.beginPath();
    ctx.roundRect(60, boxY, canvas.width - 120, 160, 24);
    ctx.fill();
    ctx.strokeStyle = '#B8D4DE';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Original MRP with strikethrough
    ctx.fillStyle = '#718096';
    ctx.font = '20px system-ui, sans-serif';
    const mrpLabel = posterDesign.mrpLabel || (isMarathi ? 'नियमित किंमत' : 'MRP');
    ctx.fillText(`${mrpLabel}: ₹${originalPrice}`, canvas.width / 2, boxY + 45);
    ctx.strokeStyle = '#E53E3E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 75, boxY + 38);
    ctx.lineTo(canvas.width / 2 + 75, boxY + 38);
    ctx.stroke();

    // Discounted Price
    ctx.fillStyle = '#1B7340';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText(`₹${discountedPrice}`, canvas.width / 2, boxY + 115);

    // Big Discount Pill Badge
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 140, boxY + 180, 280, 44, 22);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#92400E';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(posterDesign.calloutBadge || (isMarathi ? `फ्लॅट ${discountPercent}% सूट आजच!` : `FLAT ${discountPercent}% OFF TODAY`), canvas.width / 2, boxY + 208);

    // Urgency Banner
    const urgY = boxY + 245;
    ctx.fillStyle = '#FBF0EA';
    ctx.fillRect(16, urgY, canvas.width - 32, 50);
    ctx.fillStyle = '#B36841';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`⏳ ${posterDesign.urgencyLabel || urgency}`, canvas.width / 2, urgY + 31);

    // Footer Info
    ctx.fillStyle = '#507382';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(posterDesign.footerNote || (isMarathi ? 'त्वरित घरपोच सेवा • UPI स्वीकारले जाईल' : `Order & Free Local Delivery: ${storeProfile?.phone || '+91 98765 43210'}`), canvas.width / 2, urgY + 80);
    ctx.fillText(isMarathi ? 'स्टॉक संपण्यापूर्वी त्वरित खरेदी करा' : 'Scan & Pay via UPI accepted', canvas.width / 2, urgY + 102);

    // Trigger download
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `StockIt_${isMarathi ? 'Marathi' : 'English'}_Poster_${item.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#162B33]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-studio-title"
    >
      <div className="bg-white rounded-3xl border border-[#B8D4DE] shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#213D48] text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#DCEEF3] text-[#213D48] flex items-center justify-center shadow-inner">
              <Sparkles className="w-5 h-5 text-[#D99B78]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="promo-studio-title" className="text-base font-bold text-white">
                  Promo Studio
                </h3>
                <span className="text-[10px] font-bold bg-[#DCEEF3]/20 text-[#DCEEF3] px-2 py-0.5 rounded-full uppercase">
                  {item.status.replace('-', ' ')}
                </span>
              </div>
              <p className="text-xs text-[#DCEEF3]/80">
                Create customer offers & print posters for {item.name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            aria-label="Close Promo Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Split Grid: Left WhatsApp Generator (55%) vs Right Gemini Poster (45%) */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* Left Column: WhatsApp Generator & Tuner */}
          <section aria-label="WhatsApp Broadcast Generator" className="lg:col-span-7 space-y-4">
            {/* Quick Controls Row */}
            <div className="bg-[#F3F8FA] p-4 rounded-2xl border border-[#B8D4DE] space-y-3">
              {/* Language Selector */}
              <div>
                <label className="text-[11px] font-bold uppercase text-[#507382] flex items-center gap-1.5 mb-1.5">
                  <Languages className="w-3.5 h-3.5 text-[#213D48]" />
                  Campaign & Poster Language
                </label>
                <div className="flex items-center gap-2" role="group" aria-label="Language selection">
                  {['Hinglish', 'English', 'Marathi'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      aria-pressed={language === lang}
                      className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all ${
                        language === lang
                          ? 'bg-[#213D48] text-white shadow-sm ring-2 ring-[#213D48]'
                          : 'bg-white text-[#507382] border border-[#B8D4DE] hover:bg-[#E4EFF3]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Urgency Selector */}
              <div>
                <label htmlFor="urgency-select" className="text-[11px] font-bold uppercase text-[#507382] flex items-center gap-1.5 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D99B78]" />
                  Clearance Urgency Hook
                </label>
                <select
                  id="urgency-select"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full text-xs bg-white text-[#162B33] font-medium p-2 rounded-xl border border-[#B8D4DE] focus:outline-none focus:ring-2 focus:ring-[#213D48]/30"
                >
                  <option value="Valid till 8 PM today">Valid till 8 PM today (आज रात्री ८ वाजेपर्यंत)</option>
                  <option value="Fresh batch clearance — today only">Fresh batch clearance — today only (फक्त आजच)</option>
                  <option value="First 15 neighborhood customers">First 15 neighborhood customers (पहिल्या १५ ग्राहकांसाठी)</option>
                  <option value="Weekend Special — while stock lasts">Weekend Special — while stock lasts (साठा संपेपर्यंत)</option>
                </select>
              </div>

              {/* Interactive Discount Tuner */}
              <div className="pt-2 border-t border-[#B8D4DE]/40">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-[#162B33] flex items-center gap-1">
                    <Percent className="w-3.5 h-3.5 text-[#507382]" />
                    Discount: <strong className="text-amber-800 ml-1">{discountPercent}% OFF</strong>
                  </span>
                  <span className="text-[11px] text-[#507382]">
                    MRP: <del>₹{originalPrice}</del> &rarr; <strong className="text-emerald-800 text-sm">₹{discountedPrice}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[15, 20, 25, 30, 40, 50].map((disc) => (
                    <button
                      key={disc}
                      onClick={() => setDiscountPercent(disc)}
                      className={`flex-1 py-1 rounded-full text-xs font-bold transition-all ${
                        discountPercent === disc
                          ? 'bg-[#213D48] text-white shadow'
                          : 'bg-white text-[#162B33] border border-[#B8D4DE] hover:bg-slate-100'
                      }`}
                    >
                      {disc}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editable WhatsApp Preview Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="promo-copy-textarea" className="text-xs font-bold text-[#162B33] flex items-center gap-1.5">
                  <span>WhatsApp Message ({language})</span>
                  {isCopyLoading && <span className="text-[10px] text-amber-700 animate-pulse font-normal">• Writing message...</span>}
                </label>
                <span className="text-[10px] text-[#507382]">Formatted for WhatsApp</span>
              </div>

              <textarea
                id="promo-copy-textarea"
                rows={8}
                value={copyText}
                onChange={(e) => setCopyText(e.target.value)}
                className="w-full text-xs font-sans leading-relaxed p-3.5 rounded-2xl bg-[#EBF7F2] border border-emerald-300 text-[#162B33] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 shadow-inner resize-none font-medium"
                aria-label="WhatsApp promotional message copy"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={handleCopy}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-bold bg-[#DCEEF3] hover:bg-[#B8D4DE] text-[#1A333E] border border-[#B8D4DE] transition-all shadow-sm"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Message'}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Share on WhatsApp</span>
              </button>
            </div>
          </section>

          {/* Right Column: In-Store Shelf Poster */}
          <section aria-label="In-Store Poster Preview" className="lg:col-span-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-[#162B33] uppercase tracking-wide">
                  Shelf Poster ({language})
                </label>
                
                <button
                  onClick={handleRegenerateGeminiPoster}
                  disabled={isPosterLoading}
                  className="text-[10px] font-bold text-[#213D48] hover:text-[#162B33] bg-[#E4EFF3] hover:bg-[#DCEEF3] px-2.5 py-1 rounded-full flex items-center gap-1 transition-all"
                  title="Generate new design variations"
                >
                  <RefreshCw className={`w-3 h-3 ${isPosterLoading ? 'animate-spin' : ''}`} />
                  <span>{isPosterLoading ? 'Updating...' : 'Change Poster Style'}</span>
                </button>
              </div>

              {/* Printable Poster Canvas */}
              <div
                id="shelf-talker-card"
                ref={posterRef}
                className="bg-white border-4 border-[#213D48] rounded-3xl overflow-hidden shadow-lg p-5 text-center space-y-3 relative transition-all"
              >
                {/* Header Banner */}
                <div 
                  className="text-white -mx-5 -mt-5 p-3.5"
                  style={{ backgroundColor: posterDesign.headerBgColor || '#213D48' }}
                >
                  <h4 className="font-black text-sm uppercase tracking-wider text-white">
                    {storeProfile?.name || 'Sharma Kirana & General Store'}
                  </h4>
                  <p className="text-[10px] text-[#DCEEF3]/80">
                    {storeProfile?.subtitle || (isMarathi ? 'स्थानिक ग्राहक सेवा केंद्र' : 'Local Commerce Hub')} • {storeProfile?.locality || 'Sector 14'}
                  </p>
                </div>

                {/* Offer Headline in Marathi or English */}
                <div 
                  className="inline-block text-white font-black text-xs px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm"
                  style={{ backgroundColor: posterDesign.accentColor || '#D9826C' }}
                >
                  {posterDesign.catchyHeadline || (isMarathi ? '⚡ महा-बचत स्टॉक क्लिअरन्स' : 'SPECIAL CLEARANCE OFFER')}
                </div>

                {/* Product Name */}
                <h5 className="font-extrabold text-base text-[#162B33] leading-snug px-2">
                  {item.name}
                </h5>

                {/* Sub-headline in Marathi or English */}
                <p className="text-[11px] text-[#507382] italic -mt-1 font-medium">
                  {posterDesign.subHeadline || (isMarathi ? '१००% खात्रीशीर ताजा माल • गावात सर्वात स्वस्त' : 'Guaranteed Fresh • Unbeatable Neighborhood Price')}
                </p>

                {/* Pricing Box */}
                <div className="bg-[#F3F8FA] rounded-2xl p-3 border border-[#B8D4DE] space-y-0.5">
                  <div className="text-xs text-[#507382]">
                    <span>{posterDesign.mrpLabel || (isMarathi ? 'नियमित किंमत' : 'Regular MRP')}: </span>
                    <del className="text-red-600 font-bold">₹{originalPrice}</del>
                  </div>
                  <div className="text-3xl font-black text-emerald-800 tracking-tight">
                    ₹{discountedPrice}
                  </div>
                  <div className="inline-block bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-1">
                    {posterDesign.calloutBadge || (isMarathi ? `फ्लॅट ${discountPercent}% सूट आजच!` : `FLAT ${discountPercent}% OFF TODAY`)}
                  </div>
                </div>

                {/* Urgency Hook */}
                <div className="text-[11px] font-bold text-[#B36841] bg-[#FBF0EA] border border-[#D99B78]/40 p-1.5 rounded-xl flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{posterDesign.urgencyLabel || (isMarathi && urgency === 'Valid till 8 PM today' ? 'आज रात्री ८ वाजेपर्यंतच वैध' : urgency)}</span>
                </div>

                {/* Footer details */}
                <div className="text-[10px] text-[#507382] border-t border-[#B8D4DE]/60 pt-2 flex items-center justify-around">
                  <span>{posterDesign.trustBadge || (isMarathi ? 'अस्सल व ताजा साठा' : '100% Genuine Batch')}</span>
                  <span>{posterDesign.footerNote || (isMarathi ? 'UPI स्वीकारले जाईल' : 'UPI Accepted')}</span>
                </div>
              </div>
            </div>

            {/* Poster Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handlePrintPoster}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-full bg-[#213D48] text-white hover:bg-[#162B33] transition-all shadow-sm"
                title="Print shelf poster"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Shelf Poster</span>
              </button>

              <button
                onClick={handleDownloadPNG}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-full bg-white hover:bg-[#E4EFF3] text-[#213D48] border border-[#B8D4DE] transition-all shadow-sm"
                title="Export high-res PNG image"
              >
                <Download className="w-3.5 h-3.5 text-[#507382]" />
                <span>Download Poster PNG</span>
              </button>
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#E4EFF3]/60 px-6 py-3 border-t border-[#B8D4DE] flex items-center justify-between text-xs text-[#507382]">
          <span>Tip: Sharing offers in evening neighborhood WhatsApp groups helps clear 60%+ of stock</span>
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-full font-bold bg-[#213D48] text-white hover:bg-[#162B33] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
