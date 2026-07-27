import { config } from '../config/env.config.js';

export const calculateFoodMacrosWithAi = async (foodName) => {
  const cleanName = foodName.trim();
  const groqKey = process.env.GROQ_API_KEY;

  const systemMsg = 'You are a professional nutritionist API. Respond ONLY with a raw valid JSON object without markdown formatting. The JSON must contain: {"calories": number, "proteinG": number, "carbsG": number, "fatG": number}.';
  const userMsg = `Estimate calories and macros for: "${cleanName}".`;

  // 1. Try Groq Free API if key is available
  if (groqKey && groqKey.trim() !== '') {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey.trim()}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemMsg },
            { role: 'user', content: userMsg }
          ],
          temperature: 0.1
        })
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices[0]?.message?.content;
        if (content) {
          const jsonStr = content.substring(content.indexOf('{'), content.lastIndexOf('}') + 1);
          const parsed = JSON.parse(jsonStr);
          return {
            calories: Math.round(parsed.calories || 250),
            proteinG: Math.round(parsed.proteinG || 20),
            carbsG: Math.round(parsed.carbsG || 25),
            fatG: Math.round(parsed.fatG || 8)
          };
        }
      }
    } catch (err) {}
  }

  // 2. Try Free Pollinations AI Engine (No API Key Required!)
  try {
    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemMsg },
          { role: 'user', content: userMsg }
        ],
        model: 'openai'
      })
    });

    if (response.ok) {
      const text = await response.text();
      if (text && text.includes('{')) {
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const parsed = JSON.parse(jsonStr);
        return {
          calories: Math.round(parsed.calories || 250),
          proteinG: Math.round(parsed.proteinG || 20),
          carbsG: Math.round(parsed.carbsG || 25),
          fatG: Math.round(parsed.fatG || 8)
        };
      }
    }
  } catch (err) {}

  // 3. Built-in Local Macro Estimator (Instant, 100% Free)
  const lower = cleanName.toLowerCase();

  let calories = 320;
  let proteinG = 22;
  let carbsG = 30;
  let fatG = 10;

  if (lower.includes('egg') || lower.includes('omelette')) {
    const qty = lower.includes('3') ? 3 : lower.includes('2') ? 2 : 2;
    calories = qty * 78 + 70;
    proteinG = qty * 6.5 + 4;
    carbsG = 2;
    fatG = qty * 5 + 6;
  } else if (lower.includes('chicken') || lower.includes('turkey')) {
    calories = 380;
    proteinG = 42;
    carbsG = 12;
    fatG = 8;
  } else if (lower.includes('salmon') || lower.includes('fish')) {
    calories = 420;
    proteinG = 36;
    carbsG = 8;
    fatG = 18;
  } else if (lower.includes('banana')) {
    calories = 105;
    proteinG = 1.3;
    carbsG = 27;
    fatG = 0.3;
  } else if (lower.includes('oatmeal') || lower.includes('oats')) {
    calories = 310;
    proteinG = 12;
    carbsG = 48;
    fatG = 6;
  }

  return {
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    carbsG: Math.round(carbsG),
    fatG: Math.round(fatG)
  };
};
