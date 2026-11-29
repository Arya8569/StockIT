import { InventoryItem, PromoTemplate, StoreProfile } from '../types';

export function generatePromosForItem(
  item: InventoryItem,
  store: StoreProfile
): PromoTemplate[] {
  const discount = item.status === 'near-expiry' 
    ? Math.min(45, Math.max(20, Math.round((14 - item.daysToExpiry) * 2.5 + 15)))
    : item.status === 'overstock'
    ? 25
    : 10;

  const discountedPrice = Math.round(item.sellingPrice * (1 - discount / 100));

  const templates: PromoTemplate[] = [
    {
      id: 'promo-flash',
      type: 'flash_sale',
      title: '⚡ 4-Hour Evening Flash Clearance',
      tagline: 'Fresh Stock Rush for Neighborhood Families',
      targetAudience: 'Locals & Regular Evening Walkers',
      suggestedDiscountPercent: discount,
      hindiHeadline: `🔥 सीमित समय महा-बचत! ${item.name} केवल ₹${discountedPrice} में!`,
      englishHeadline: `⚡ Flash Deal: Get ${item.name} at Flat ${discount}% OFF!`,
      hinglishCopy: `Aaj shaam ki exclusive deal! 🛒 Fresh stock clearance at ${store.name}. ${item.name} par payein flat ${discount}% ki zabardast chhoot. MRP ₹${item.sellingPrice} ab sirf ₹${discountedPrice}! Stock limited hai, jaldi aaiye ya WhatsApp par order kijiye!`,
      whatsappMessage: `*📢 SPECIAL EVENING OFFER FROM ${store.name.toUpperCase()}*\n\n🔥 *${item.name}*\n🏷️ *MRP:* ~₹${item.sellingPrice}~\n✨ *Offer Price:* *₹${discountedPrice}* (${discount}% OFF)\n⏳ *Valid Till:* Today 9:00 PM only!\n\n📍 *Visit:* ${store.locality}\n📲 *Direct WhatsApp Order:* Reply with *"HAAN [Qty]"* to book before stock clears!\n💳 UPI Accepted: \`${store.upiId}\``
    },
    {
      id: 'promo-bundle',
      type: 'bundle',
      title: '🧺 Weekly Kirana Super Combo Saver',
      tagline: 'Pair with Daily Essentials (Atta/Rice/Tea)',
      targetAudience: 'Monthly Grocery Shoppers & Families',
      suggestedDiscountPercent: discount + 5,
      hindiHeadline: `किराना महा-बंडल: ${item.name} के साथ अतिरिक्त बचत!`,
      englishHeadline: `Smart Grocery Bundle: Pair ${item.name} & Save More!`,
      hinglishCopy: `Apne mahine ke rashan par extra bachat! Jab aap ${store.name} se ₹500+ ka ration lete hain, toh ${item.name} milega flat ₹${discountedPrice} mein. Apni rasoi ke liye sabse behtar aur kifayati!`,
      whatsappMessage: `*🛍️ SMART SAVINGS BUNDLE — ${store.name}*\n\nPair *${item.name}* with your monthly essentials and get flat *${discount + 5}% OFF*!\n\n✔️ Fresh Batch Guaranteed\n✔️ Free Local Doorstep Delivery on orders above ₹499\n\n💬 Message us your grocery list or call *${store.phone}* now!`
    },
    {
      id: 'promo-loyalty',
      type: 'loyalty_deal',
      title: '🤝 Padosi VIP WhatsApp Broadcast',
      tagline: 'Exclusive Perks for Registered Regulars',
      targetAudience: 'Apartment & Colony WhatsApp Groups',
      suggestedDiscountPercent: discount,
      hindiHeadline: `हमारे विशेष ग्राहकों के लिए: ${item.name} पर ख़ास उपहार!`,
      englishHeadline: `VIP Neighborhood Special: Reserved stock for you`,
      hinglishCopy: `Dear Neighbor, humare sabhi purane aur loyal customers ke liye ${item.name} par special discount reserved hai. Store par aakar code *NEIGHBOR${discount}* batayein aur instantly discount payein!`,
      whatsappMessage: `*Namaste Padosi! 🙏*\n\nThank you for choosing *${store.name}*. Today we have reserved limited units of *${item.name}* exclusively for our society members at *₹${discountedPrice}* (Regular ₹${item.sellingPrice}).\n\n👉 *Claim code:* \`NEIGHBOR${discount}\`\n🛵 Instant 15-min delivery in our sector. Reply to order!`
    }
  ];

  return templates;
}
