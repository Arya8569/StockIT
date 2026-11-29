/**
 * Hyperlocal Promo Service for StockIt
 * Hybrid AI Pipeline:
 * 1. Groq for ultra-efficient, sub-second text copy generation
 * 2. Google Gemini for visual poster design concepts & styling (supports Marathi, Hinglish, English)
 * 3. Deterministic rule-based fallbacks for zero-latency offline reliability
 */

/**
 * Deterministic rule-based fallback copy generator
 */
export function buildFallbackCopy({
  itemName,
  originalPrice,
  discountedPrice,
  discountPercent,
  language = 'Hinglish',
  urgency = 'Valid till 8 PM today',
  storeName = 'Sharma Kirana & General Store',
  locality = 'Main Market, Sector 14',
  phone = '+91 98765 43210'
}) {
  if (language === 'Marathi') {
    return `*📢 ${storeName.toUpperCase()} — विशेष ग्राहक ऑफर!* 🛒\n\n` +
      `🔥 *${itemName}*\n` +
      `🏷️ नियमित किंमत: ~₹${originalPrice}~\n` +
      `✨ *सवलत किंमत: ₹${discountedPrice}* (फ्लॅट *${discountPercent}% सूट*)\n` +
      `⏳ *मुदत:* *${urgency}*\n\n` +
      `ताजा स्टॉक आणि खात्रीशीर गुणवत्ता! मर्यादित साठा शिल्लक आहे.\n\n` +
      `📍 *पत्ता:* ${locality}\n` +
      `📲 *ऑर्डर करण्यासाठी:* लगेच *"HO [नग]"* लिहून व्हॉट्सॲपवर पाठवा किंवा कॉल करा: ${phone}\n` +
      `🛵 कॉलनीमध्ये त्वरित घरपोच सेवा उपलब्ध! 🙏`;
  }

  if (language === 'Hinglish') {
    return `*📢 SPECIAL NEIGHBORHOOD OFFER FROM ${storeName.toUpperCase()}* 🛒\n\n` +
      `🔥 *${itemName}*\n` +
      `🏷️ MRP: ~₹${originalPrice}~\n` +
      `✨ *Offer Price: ₹${discountedPrice}* (Flat *${discountPercent}% OFF*)\n` +
      `⏳ *Deal Deadline:* *${urgency}*\n\n` +
      `Aapke neighborhood store par fresh stock clearance rush! MRP ₹${originalPrice} ka item ab sirf ₹${discountedPrice} mein. Stock limited hai, der na karein!\n\n` +
      `📍 *Visit:* ${locality}\n` +
      `📲 *Instant WhatsApp Booking:* Reply with *"HAAN [Quantity]"* to reserve your pack!\n` +
      `🛵 Free doorstep delivery in our society on orders above ₹199. Call: ${phone}`;
  }

  return `*📢 NEIGHBORHOOD EXCLUSIVE DEAL — ${storeName.toUpperCase()}* 🛒\n\n` +
    `🔥 *${itemName}*\n` +
    `🏷️ Regular MRP: ~₹${originalPrice}~\n` +
    `✨ *Special Price: ₹${discountedPrice}* (Save *${discountPercent}%*)\n` +
    `⏳ *Offer Validity:* *${urgency}*\n\n` +
    `Exclusive neighborhood clearance discount on 100% authentic stock. Grab yours before current batch clears out!\n\n` +
    `📍 *Location:* ${locality}\n` +
    `📲 *To Order:* Reply to this message with your quantity or call *${phone}*\n` +
    `🛵 Fast 15-minute doorstep delivery in our locality!`;
}

/**
 * Deterministic fallback poster visual design structure (multilingual)
 */
export function buildFallbackPosterDesign({
  itemName,
  discountPercent,
  status = 'near-expiry',
  language = 'Hinglish',
  urgency = 'Valid till 8 PM today',
  storeName = 'Sharma Kirana & General Store',
  locality = 'Sector 14'
}) {
  const isNearExpiry = status === 'near-expiry';
  const isMarathi = language === 'Marathi';

  if (isMarathi) {
    return {
      catchyHeadline: isNearExpiry ? '⚡ महा-बचत स्टॉक क्लिअरन्स' : '🧺 सुपर सेव्हर धमाका ऑफर',
      subHeadline: '१००% खात्रीशीर ताजा माल • गावात सर्वात स्वस्त भाव',
      accentColor: isNearExpiry ? '#D9826C' : '#507382',
      headerBgColor: '#213D48',
      calloutBadge: `फ्लॅट ${discountPercent}% सूट आजच!`,
      trustBadge: 'अस्सल व ताजा साठा • मर्यादित नग',
      footerNote: `त्वरित घरपोच सेवा • UPI स्वीकारले जाईल`,
      mrpLabel: 'नियमित किंमत',
      offerLabel: 'खास सवलत किंमत',
      urgencyLabel: urgency === 'Valid till 8 PM today' ? 'आज रात्री ८ वाजेपर्यंतच वैध' : urgency
    };
  }

  return {
    catchyHeadline: isNearExpiry ? '⚡ FLASH CLEARANCE SALE' : '🧺 SUPER SAVER CLEARANCE',
    subHeadline: isNearExpiry ? 'Fresh Neighborhood Batch • Flat Discount' : 'Stock Liquidation • Big Family Savings',
    accentColor: isNearExpiry ? '#D9826C' : '#507382',
    headerBgColor: '#213D48',
    calloutBadge: `FLAT ${discountPercent}% OFF TODAY`,
    trustBadge: '100% Guaranteed Fresh & Authentic',
    footerNote: `Order & Free Local Delivery: ${locality} • UPI Accepted`,
    mrpLabel: 'Regular MRP',
    offerLabel: 'Special Offer Price',
    urgencyLabel: urgency
  };
}

/**
 * Generates promo text copy with Groq (with instant fallback)
 */
export async function generatePromoCopy(params) {
  try {
    const res = await fetch('/api/generate-promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.copy) {
        return { 
          copy: data.copy, 
          source: 'groq', 
          latencyMs: data.latencyMs, 
          engine: 'Groq Cloud' 
        };
      }
    }
  } catch (err) {
    console.info('Using local deterministic promo fallback:', err.message);
  }

  return { copy: buildFallbackCopy(params), source: 'fallback', engine: 'Deterministic Engine' };
}

/**
 * Generates visual poster design concept with Google Gemini (supports Marathi, Hinglish, English)
 */
export async function generateGeminiPosterDesign(params) {
  try {
    const res = await fetch('/api/generate-poster', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.design) {
        return { 
          design: data.design, 
          source: 'gemini', 
          model: 'Gemini 3.1 Flash' 
        };
      }
    }
  } catch (err) {
    console.info('Using local poster design fallback:', err.message);
  }

  return { 
    design: buildFallbackPosterDesign(params), 
    source: 'fallback', 
    model: 'Multilingual Poster Engine' 
  };
}
