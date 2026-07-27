import { generateAiCoachResponse } from '../services/aiCoach.service.js';

// In-Memory Chat History Store
const inMemoryChatHistory = [
  { id: 'c_1', sender: 'assistant', content: 'Hello Athlete! I am your FitAI Central AI Agent & Controller. Ask me to log meals, create workouts, update goals, handle injuries, or manage hydration — I execute actions directly across all app modules.', createdAt: new Date(Date.now() - 3600000) }
];

export const sendMessage = async (req, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ status: 'error', message: 'Prompt message cannot be empty.' });
    }

    const userMessage = {
      id: `c_u_${Date.now()}`,
      sender: 'user',
      content: prompt,
      createdAt: new Date()
    };

    inMemoryChatHistory.push(userMessage);

    const aiResult = await generateAiCoachResponse(prompt, { userId: req.user?.userId });
    const replyText = typeof aiResult === 'string' ? aiResult : aiResult.replyMessage;
    const executedAction = typeof aiResult === 'object' ? aiResult.executedAction : null;

    const aiMessage = {
      id: `c_a_${Date.now()}`,
      sender: 'assistant',
      content: replyText,
      executedAction,
      createdAt: new Date()
    };

    inMemoryChatHistory.push(aiMessage);

    res.status(200).json({
      status: 'success',
      data: {
        userMessage,
        aiMessage,
        executedAction
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      data: inMemoryChatHistory
    });
  } catch (error) {
    next(error);
  }
};

export const clearHistory = async (req, res, next) => {
  try {
    inMemoryChatHistory.length = 0;
    inMemoryChatHistory.push({
      id: `c_1_${Date.now()}`,
      sender: 'assistant',
      content: 'Chat history cleared. How can I assist your fitness journey today?',
      createdAt: new Date()
    });

    res.status(200).json({
      status: 'success',
      message: 'Chat history cleared'
    });
  } catch (error) {
    next(error);
  }
};
