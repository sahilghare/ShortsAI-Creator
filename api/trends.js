export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { region = 'India', category = 'All' } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({ error: 'GEMINI_API_KEY missing in Vercel' });
  }

  const today = new Date().toISOString().split('T')[0];

  const prompt = `Today is ${today}. You are a YouTube & Social Media Trends Analyst.
Give me 6 currently trending, realistic, high-potential video topic ideas for:
Region: ${region}
Category: ${category}

Return ONLY valid JSON array with no markdown, no backticks, no extra text.
Each object must have exactly these keys:
"rank": short string like "#1 Gaming" or "#2 Politics",
"views": realistic estimate like "2.4M Views • Today",
"title": catchy viral video title (in Hinglish/English mix),
"category": "${category === 'All' ? 'People and Blogs' : category}"`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    text = text.replace(/```json|```/g, '').trim();

    const trends = JSON.parse(text);
    return res.status(200).json({ trends, date: today });
  } catch (err) {
    return res.status(200).json({ error: err.message, trends: [] });
  }
}
