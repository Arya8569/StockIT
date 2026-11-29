import { describe, it, expect } from 'vitest';
import { 
  buildFallbackCopy, 
  generatePromoCopy,
  buildFallbackPosterDesign,
  generateGeminiPosterDesign
} from '../src/services/promoService';

describe('Hybrid AI Promo Studio Pipeline', () => {
  const mockItem = {
    itemName: 'Amul Taaza Milk 500ml',
    originalPrice: 32,
    discountedPrice: 24,
    discountPercent: 25,
    status: 'near-expiry',
    storeName: 'Sharma Kirana Store',
    locality: 'Sector 14, Gurugram',
    phone: '+91 98765 43210'
  };

  it('generates high-efficiency WhatsApp copy via Groq service with instant fallback', async () => {
    const result = await generatePromoCopy({
      ...mockItem,
      language: 'Hinglish',
      urgency: 'Valid till 8 PM today'
    });

    expect(result).toBeDefined();
    expect(result.copy).toContain('*Amul Taaza Milk 500ml*');
    expect(result.copy).toContain('*Offer Price: ₹24*');
    expect(result.copy).toContain('SHARMA KIRANA STORE');
  });

  it('builds structured poster design layout with Gemini design tokens', () => {
    const posterDesign = buildFallbackPosterDesign({
      itemName: 'Cadbury Celebrations Box',
      discountPercent: 30,
      status: 'overstock',
      storeName: 'Sharma Kirana Store',
      locality: 'Sector 14'
    });

    expect(posterDesign.catchyHeadline).toBeDefined();
    expect(posterDesign.calloutBadge).toContain('30%');
    expect(posterDesign.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(posterDesign.headerBgColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('generateGeminiPosterDesign resolves cleanly with design tokens', async () => {
    const result = await generateGeminiPosterDesign({
      itemName: 'Artisan Whole Wheat Bread',
      discountPercent: 25,
      status: 'near-expiry'
    });

    expect(result).toBeDefined();
    expect(result.design).toBeDefined();
    expect(result.design.catchyHeadline).toBeDefined();
    expect(result.design.calloutBadge).toBeDefined();
  });
});
