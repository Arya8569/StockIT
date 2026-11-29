/**
 * Serverless API Endpoint: api/generate-promo.js
 * High-efficiency Groq copy generation using active fast models
 * Explicitly instructs model to use universal WhatsApp emojis and ensures proper UTF-8 output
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
    urgency = 'Valid till 8 PM today',
    storeName = 'Sharma Kirana & General Store',
    locality = 'Sector 14'
  } = req.body || {};

  if (!itemName) {
    return res.status(400).json({ error: 'Missing required field: itemName' });
  }

  const apiKey = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: 'GROQ_API_KEY not configured on server',
      fallbackRequested: true
    });
  }

  const systemPrompt = `You are a high-speed Indian Kirana advertising AI. Write a concise, high-converting WhatsApp promo announcement.
- Language: ${language} (if Hinglish: conversational Roman Hindi; if Marathi: Marathi Devnagari; if English: warm neighborhood retail tone).
- Product: ${itemName}
- MRP: ₹${originalPrice} | Offer Price: ₹${discountedPrice} (${discountPercent}% OFF)
- Status: ${status === 'near-expiry' ? 'Flash Clearance' : 'Overstock Deal'}
- Urgency: ${urgency}
- Store: ${storeName}, ${locality}
- Use WhatsApp formatting (*bold*, ~strike~ for MRP).
- Use standard universal mobile emojis (e.g. 📢, 🔥, 🛒, 🏷️, ⚡, 📍, 📲, 🛵). Never output unrecognized or surrogate symbols.
- Under 90 words. Output ONLY the ready-to-send WhatsApp message text.`;

  // Fallback candidate models supported on your Groq key
  const candidateModels = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];

  for (const model of candidateModels) {
    try {
      const startTime = Date.now();
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Generate the WhatsApp promo for ${itemName}.` }
          ],
          temperature: 0.6,
          max_tokens: 220
        })
      });

      const latencyMs = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        const copyText = data.choices?.[0]?.message?.content?.trim();
        if (copyText) {
          return res.status(200).json({
            success: true,
            copy: copyText,
            model,
            engine: 'Groq Cloud',
            latencyMs,
            language,
            urgency
          });
        }
      }
    } catch (err) {
      console.warn(`Groq error with model ${model}:`, err.message);
    }
  }

  return res.status(500).json({ error: 'Groq copy generation failed', fallbackRequested: true });
}
