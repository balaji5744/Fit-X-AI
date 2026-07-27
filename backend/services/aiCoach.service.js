import { executeAgentTool } from './aiAgentTools.service.js';

/**
 * FitAI Pro AI Coach Service
 * Supports Free Models via Pollinations Free AI, Groq API (llama-3.1-8b-instant),
 * OpenAI API, and Built-in Local AI Engine.
 */
export const generateAiCoachResponse = async (prompt, userContext = {}) => {
  const cleanPrompt = prompt.trim();
  const lower = cleanPrompt.toLowerCase();
  const apiKey = process.env.OPENAI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let toolToExecute = null;
  let toolArgs = {};

  // Intent parsing & tool decision matrix
  if (lower.includes('meal plan') || lower.includes('plan my meals') || lower.includes('diet plan') || (lower.includes('meal') && lower.includes('plan'))) {
    const matchDays = lower.match(/(\d+)\s*day/);
    const daysCount = matchDays ? Number(matchDays[1]) : 7;
    toolToExecute = 'CreateMealPlan';
    toolArgs = { daysCount };
  } else if (lower.includes('log') && (lower.includes('breakfast') || lower.includes('lunch') || lower.includes('dinner') || lower.includes('snack') || lower.includes('banana') || lower.includes('chicken') || lower.includes('eat') || lower.includes('ate'))) {
    const mealType = lower.includes('lunch') ? 'Lunch' : lower.includes('dinner') ? 'Dinner' : lower.includes('snack') ? 'Snack' : 'Breakfast';
    toolToExecute = 'LogMeal';
    toolArgs = { mealType, foodName: cleanPrompt.replace(/log|for breakfast|for lunch|for dinner|for snack/gi, '').trim() || cleanPrompt };
  } else if (lower.includes('water') || lower.includes('drink') || lower.includes('drank') || lower.includes('hydration')) {
    const match = lower.match(/\d+/);
    const amountMl = match ? Number(match[0]) : 250;
    toolToExecute = 'LogWater';
    toolArgs = { amountMl };
  } else if (lower.includes('reduce calories') || lower.includes('increase protein') || lower.includes('change goal') || lower.includes('target calories') || lower.includes('reduce') || lower.includes('increase')) {
    toolToExecute = 'UpdateGoals';
    toolArgs = { dailyCalories: 2000, fitnessGoal: 'fatloss' };
  } else if (lower.includes('workout') || lower.includes('routine') || lower.includes('push') || lower.includes('pull') || lower.includes('leg') || lower.includes('split')) {
    const matchDays = lower.match(/(\d+)\s*day/);
    const daysCount = matchDays ? Number(matchDays[1]) : 5;
    const muscleGroup = lower.includes('push') ? 'Chest & Shoulders' : lower.includes('pull') ? 'Back & Biceps' : lower.includes('leg') ? 'Legs & Core' : 'Full Body';
    toolToExecute = 'CreateWorkout';
    toolArgs = { title: `AI ${muscleGroup} Split`, muscleGroup, durationMinutes: 45, daysCount };
  } else if (lower.includes('injur') || lower.includes('pain') || lower.includes('hurt') || lower.includes('shoulder') || lower.includes('knee')) {
    const bodyPart = lower.includes('knee') ? 'knee' : lower.includes('back') ? 'back' : 'shoulder';
    toolToExecute = 'HandleInjury';
    toolArgs = { bodyPart };
  } else if (lower.includes('travel') || lower.includes('hotel') || lower.includes('vacation') || lower.includes('trip')) {
    toolToExecute = 'HandleTravel';
    toolArgs = { durationDays: 7 };
  } else if (lower.includes('grocery') || lower.includes('shopping') || (lower.includes('add') && lower.includes('list'))) {
    toolToExecute = 'GenerateShoppingList';
    toolArgs = { items: [cleanPrompt.replace(/add|to grocery list|to list|to shopping list/gi, '').trim() || 'Protein Snacks'] };
  }

  let actionResult = null;
  if (toolToExecute) {
    actionResult = await executeAgentTool(toolToExecute, toolArgs, userContext);
  }

  const systemMessage = 'You are FitAI Pro Central AI Coach and App Controller. Respond concisely, confirm tool actions executed across app modules, and outline actionable fitness advice.';
  const userMessageContent = `${cleanPrompt}${actionResult ? `\n[System Action Executed: ${actionResult.message}]` : ''}`;

  // 1. Try Groq Free API if GROQ_API_KEY is available (llama-3.1-8b-instant)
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
            { role: 'system', content: systemMessage },
            { role: 'user', content: userMessageContent }
          ],
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices[0]?.message?.content;
        if (content) {
          return { replyMessage: content, executedAction: actionResult };
        }
      }
    } catch (err) {}
  }

  // 2. Try Free Unlimited Pollinations AI Engine (No API key needed!)
  try {
    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: userMessageContent }
        ],
        model: 'openai'
      })
    });

    if (response.ok) {
      const text = await response.text();
      if (text && text.trim().length > 10) {
        return {
          replyMessage: text.trim(),
          executedAction: actionResult
        };
      }
    }
  } catch (err) {
    console.warn('⚠️ Pollinations Free AI endpoint unreachable, using built-in Local AI Engine:', err.message);
  }

  // 3. Built-in Local AI Engine (Zero latency, completely offline & free)
  let replyMessage = '';

  if (actionResult) {
    if (actionResult.action === 'CreateMealPlan') {
      replyMessage = `### 🥗 ${actionResult.data.daysCount}-Day Personalized AI Meal Plan Generated!

**Executed Action:** ${actionResult.message}

#### Day 1 – Day ${actionResult.data.daysCount} Daily Split:
- 🍳 **Breakfast:** Protein Oatmeal with Whey & Berries (450 kcal, P: 35g)
- 🥗 **Lunch:** Grilled Chicken & Quinoa Power Salad (600 kcal, P: 52g)
- 🥩 **Dinner:** Baked Atlantic Salmon with Sweet Potato & Broccoli (580 kcal, P: 44g)
- 🥣 **Snack:** Greek Yogurt with Honey & Raw Almonds (250 kcal, P: 20g)

*All meals have been added to your Nutrition tab and items queued to your AI Grocery List!*`;
    } else {
      replyMessage = `### 🤖 FitAI Autonomous Central Command
**Executed App Action:** ${actionResult.message}

*All app modules (Dashboard, Workouts, Nutrition, Recovery, Analytics) have been automatically synchronized!*`;
    }
  } else if (lower.includes('protein') || lower.includes('macro') || lower.includes('nutrition') || lower.includes('diet') || lower.includes('calories')) {
    replyMessage = `### 🥗 AI Central Nutrition Intelligence
Analyzing query: **"${cleanPrompt}"**

**Optimal Macro Distribution:**
- **Daily Protein:** Target 1.8g – 2.2g per kg body weight
- **Recommended Sources:** Chicken breast, Atlantic salmon, egg whites, Greek yogurt, whey isolate.
- **Action:** I can log meals, calculate macros, or adjust daily targets directly into your Nutrition module!`;
  } else if (lower.includes('workout') || lower.includes('routine') || lower.includes('chest') || lower.includes('back') || lower.includes('leg') || lower.includes('hypertrophy')) {
    replyMessage = `### 🏋️ AI Central Workout Controller
Analyzing query: **"${cleanPrompt}"**

I can generate custom splits, schedule sessions into your Workout Planner, modify routines for injuries, or build travel workouts. 

*Try asking:* "Create a 4-day push-pull split" or "I injured my shoulder".`;
  } else {
    replyMessage = `### 🤖 FitAI Pro Central AI Agent & Controller
I have analyzed your request: **"${cleanPrompt}"**

I am connected to all app modules with full read and write permissions. I can automatically:
- 🥗 Log meals & calculate macros
- 🏋️ Create & schedule workout splits
- 🎯 Update fitness goals & calories
- 🩹 Modify routines for injuries & travel
- 🛒 Manage your grocery list & hydration

How would you like me to update your application today?`;
  }

  return {
    replyMessage,
    executedAction: actionResult
  };
};
