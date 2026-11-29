/**
 * Serverless API Endpoint: api/generate-poster.js
 * Uses Google Gemini (gemini-3.1-flash-lite-preview) to generate visual poster designs,
 * color tokens, marketing headlines, and shelf-talker styling in English, Hinglish, or Marathi.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const {
    itemName,
    originalPrice,
    discountedPrice,
    discountPercent,
    status,
    language = 'Hinglish',
    storeName = 'Sharma Kirana & General Store',
    category = 'Grocery',
    urgency = 'Valid till 8 PM today'
  } = req.body || {};

  if (!itemName) {
    return res.status(400).json({ error: 'Missing required field: itemName' });
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY not configured on server',
      fallbackRequested: true
    });
  }

  const isMarathi = language === 'Marathi';

  const prompt = `You are an expert visual merchandising and creative poster designer for an Indian Kirana store in Maharashtra/India.
Generate an eye-catching visual poster design concept for a shelf-talker / A5 counter display card for:
- Item: ${itemName} (${category})
- Regular Price: ₹${originalPrice}
- Discounted Offer Price: ₹${discountedPrice} (Flat ${discountPercent}% OFF)
- Status: ${status === 'near-expiry' ? 'Flash Clearance' : 'Overstock Deal'}
- Urgency: ${urgency}
- Store: ${storeName}
- Target Language: ${language} ${isMarathi ? '(IMPORTANT: ALL text fields MUST be in authentic, fluent Marathi in Devnagari script!)' : ''}

Output strictly valid JSON with no markdown formatting:
{
  "catchyHeadline": "${isMarathi ? 'धमाका ऑफर: आजच खरेदी करा!' : 'A 3-6 word explosive headline (e.g. FLASH FRESH SAVINGS TODAY!)'}",
  "subHeadline": "${isMarathi ? '१००% खात्रीशीर ताजा माल • गावात सर्वात स्वस्त' : 'Punchy 1-line customer benefit (e.g. Guaranteed Fresh • Unbeatable Neighborhood Price)'}",
  "accentColor": "#D9826C",
  "headerBgColor": "#213D48",
  "calloutBadge": "${isMarathi ? `फ्लॅट ${discountPercent}% सूट आजच` : `FLAT ${discountPercent}% OFF TODAY`}",
  "trustBadge": "${isMarathi ? '१००% अस्सल व ताजा साठा' : '100% Original & Fresh Batch'}",
  "footerNote": "${isMarathi ? 'घरी पोहोच सेवेसाठी कॉल करा • UPI स्वीकारले जाईल' : 'Order for 15-min Colony Delivery • UPI Accepted'}",
  "mrpLabel": "${isMarathi ? 'नियमित किंमत' : 'Regular MRP'}",
  "offerLabel": "${isMarathi ? 'खास सवलत किंमत' : 'Special Offer Price'}",
  "urgencyLabel": "${isMarathi ? urgency : urgency}"
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.6
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn('Gemini API error:', errText);
      return res.status(502).json({ error: 'Gemini API request failed', fallbackRequested: true });
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    let parsedDesign;
    try {
      parsedDesign = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      parsedDesign = JSON.parse(cleaned);
    }

    return res.status(200).json({
      success: true,
      source: 'gemini',
      model: 'gemini-3.1-flash-lite-preview',
      language,
      design: parsedDesign
    });
  } catch (error) {
    console.error('Error generating poster with Gemini:', error);
    return res.status(500).json({ error: error.message, fallbackRequested: true });
  }
}
