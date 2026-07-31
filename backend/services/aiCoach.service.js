import { executeAgentTool } from './aiAgentTools.service.js';
import { callGroqAi } from './groqClient.service.js';
import { buildCoachPrompt } from './aiPromptTemplates.js';

export const generateAiCoachResponse = async (prompt, userContext = {}) => {
  const cleanPrompt = prompt.trim();
  const lower = cleanPrompt.toLowerCase();

  let toolToExecute = null;
  let toolArgs = {};

  // Intent parsing & tool decision matrix
  if (lower.includes('meal plan') || lower.includes('plan my meals') || lower.includes('diet plan') || (lower.includes('meal') && lower.includes('plan'))) {
    const matchDays = lower.match(/(\d+)\s*day/);
    const daysCount = matchDays ? Number(matchDays[1]) : 3;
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

  const { systemPrompt, userPrompt } = buildCoachPrompt(cleanPrompt, userContext, actionResult);

  const fallbackText = actionResult
    ? `### 🤖 FitAI Central Command\n**Executed Action:** ${actionResult.message}\n\n*Synchronized across all app modules!*`
    : `### 🤖 FitAI AI Coach\nAnalyzing your query: **"${cleanPrompt}"**\n\n- **Recommendation:** Maintain progressive overload, hit your daily protein target (1.8–2.2g/kg), and get 8 hours of quality sleep.`;

  const response = await callGroqAi({
    serviceName: 'AiCoachService',
    promptType: 'CoachConversation',
    systemPrompt,
    userPrompt,
    jsonMode: false,
    temperature: 0.7,
    fallbackData: fallbackText
  });

  return {
    replyMessage: typeof response.data === 'string' ? response.data : fallbackText,
    executedAction: actionResult
  };
};
