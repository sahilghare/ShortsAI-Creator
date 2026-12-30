export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      reply: 'Error: Vercel Environment Variables में GEMINI_API_KEY नहीं मिली!'
    });
  }

  if (!message) {
    return res.status(200).json({
      reply: 'Error: कृपया कोई टॉपिक या मैसेज भेजें।'
    });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(200).json({
        reply: `API Error: ${data.error.message}`
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No response generated.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({
      reply: `Server Error: ${err.message}`
    });
  }
}
