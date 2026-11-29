import { describe, it, expect } from 'vitest';
import { 
  buildFallbackCopy, 
  buildFallbackPosterDesign,
  generatePromoCopy,
  generateGeminiPosterDesign
} from '../src/services/promoService.js';

describe('Hyperlocal Promo Service - Multilingual & Discount Engine', () => {
  const baseParams = {
    itemName: 'Artisan Whole Wheat Bread 400g',
    originalPrice: 50,
    discountedPrice: 30,
    discountPercent: 40,
    urgency: 'Valid till 8 PM today',
    storeName: 'Sharma Kirana & General Store',
    locality: 'Main Market, Sector 14, Gurugram',
    phone: '+91 98765 43210'
  };

  describe('Price Discount Math & Urgency Injection', () => {
    it('accurately displays prices, percentages, and urgency hook in generated copy', () => {
      const copy = buildFallbackCopy(baseParams);
      expect(copy).toContain('₹50');
      expect(copy).toContain('₹30');
      expect(copy).toContain('40% OFF');
      expect(copy).toContain('Valid till 8 PM today');
      expect(copy).toContain('SHARMA KIRANA & GENERAL STORE');
      expect(copy).toContain('Main Market, Sector 14, Gurugram');
    });

    it('injects custom discount and urgency conditions dynamically', () => {
      const customParams = {
        ...baseParams,
        originalPrice: 200,
        discountedPrice: 150,
        discountPercent: 25,
        urgency: 'Valid for next 2 hours only'
      };
      const copy = buildFallbackCopy(customParams);
      expect(copy).toContain('₹200');
      expect(copy).toContain('₹150');
      expect(copy).toContain('25% OFF');
      expect(copy).toContain('Valid for next 2 hours only');
    });
  });

  describe('Multilingual Localization (Hinglish, English, Marathi)', () => {
    it('generates high-converting Hinglish broadcast copy', () => {
      const copy = buildFallbackCopy({ ...baseParams, language: 'Hinglish' });
      expect(copy).toContain('SPECIAL NEIGHBORHOOD OFFER');
      expect(copy).toContain('Aapke neighborhood store par fresh stock clearance rush!');
      expect(copy).toContain('HAAN [Quantity]');
      expect(copy).toContain('₹30 mein');
    });

    it('generates polite, neighborhood-focused English broadcast copy', () => {
      const copy = buildFallbackCopy({ ...baseParams, language: 'English' });
      expect(copy).toContain('NEIGHBORHOOD EXCLUSIVE DEAL');
      expect(copy).toContain('Regular MRP: ~₹50~');
      expect(copy).toContain('Special Price: ₹30');
      expect(copy).toContain('40%');
      expect(copy).toContain('Fast 15-minute doorstep delivery');
    });

    it('generates authentic Marathi broadcast copy', () => {
      const copy = buildFallbackCopy({ ...baseParams, language: 'Marathi' });
      expect(copy).toContain('विशेष ग्राहक ऑफर');
      expect(copy).toContain('नियमित किंमत: ~₹50~');
      expect(copy).toContain('सवलत किंमत: ₹30');
      expect(copy).toContain('40% सूट');
      expect(copy).toContain('ताजा स्टॉक आणि खात्रीशीर गुणवत्ता!');
      expect(copy).toContain('HO [नग]');
    });
  });

  describe('Multilingual Poster Visual Design Generation', () => {
    it('builds localized Marathi poster tokens with Devanagari labels', () => {
      const poster = buildFallbackPosterDesign({
        itemName: 'Amul Taaza Milk 500ml',
        discountPercent: 25,
        status: 'near-expiry',
        language: 'Marathi',
        urgency: 'Valid till 8 PM today'
      });

      expect(poster.catchyHeadline).toContain('महा-बचत स्टॉक क्लिअरन्स');
      expect(poster.mrpLabel).toBe('नियमित किंमत');
      expect(poster.offerLabel).toBe('खास सवलत किंमत');
      expect(poster.urgencyLabel).toBe('आज रात्री ८ वाजेपर्यंतच वैध');
      expect(poster.calloutBadge).toContain('25% सूट');
    });

    it('builds high-contrast English/Hinglish poster tokens with WCAG compliant colors', () => {
      const poster = buildFallbackPosterDesign({
        itemName: 'Borges Extra Virgin Olive Oil',
        discountPercent: 20,
        status: 'dead-stock',
        language: 'Hinglish'
      });

      expect(poster.catchyHeadline).toContain('SUPER SAVER CLEARANCE');
      expect(poster.headerBgColor).toBe('#213D48');
      expect(poster.mrpLabel).toBe('Regular MRP');
      expect(poster.offerLabel).toBe('Special Offer Price');
    });
  });

  describe('Hybrid AI Service Graceful Fallback Handling', () => {
    it('returns deterministic fallback when API endpoints are unreachable in node test environment', async () => {
      const result = await generatePromoCopy(baseParams);
      expect(result).toBeDefined();
      expect(result.copy).toContain('Artisan Whole Wheat Bread 400g');
      expect(result.source).toBe('fallback');
    });

    it('returns valid design tokens from generateGeminiPosterDesign under test environment', async () => {
      const result = await generateGeminiPosterDesign(baseParams);
      expect(result).toBeDefined();
      expect(result.design).toBeDefined();
      expect(result.design.catchyHeadline).toBeDefined();
      expect(result.design.headerBgColor).toBe('#213D48');
      expect(result.design.mrpLabel).toBeDefined();
      expect(result.design.offerLabel).toBeDefined();
    });
  });
});
