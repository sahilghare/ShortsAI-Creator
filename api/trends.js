export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { region = 'Global', category = 'All' } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({ error: 'GEMINI_API_KEY missing in Vercel' });
  }

  const today = new Date().toISOString().split('T')[0];

  const prompt = `Today is ${today}. You are a YouTube & Social Media Trends Analyst.
Give me 5 currently trending, realistic, high-potential video topic ideas for:
Region: ${region}
Category: ${category}

Return a JSON array where each object has exactly these keys:
- "rank": short string like "#1 Gaming"
- "views": realistic estimate like "2.4M Views • Today"
- "title": catchy viral video title (do NOT use double quotes inside the title)
- "category": "${category === 'All' ? 'People and Blogs' : category}"`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      }
    );

    const data = await response.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    text = text.replace(/```json|```/g, '').trim();

    const trends = JSON.parse(text);
    return res.status(200).json({ trends, date: today });
  } catch (err) {
    return res.status(200).json({
      error: 'Could not parse trends right now. Please tap again.',
      trends: []
    });
  }
}
