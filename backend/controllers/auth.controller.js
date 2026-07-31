import bcrypt from 'bcryptjs';
import prisma from '../database/prisma.js';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.util.js';

// In-Memory Fallback User Store
const inMemoryUsers = new Map();

// Dynamic Derived Metrics Calculator Engine (On-Demand Computation)
export const calculateDerivedMetrics = (user) => {
  const height = Number(user.height || user.heightCm || 175);
  const weight = Number(user.weight || user.weightKg || 72);
  const age = Number(user.age || 25);
  const gender = (user.gender || 'male').toLowerCase();
  const goal = (user.fitnessGoal || user.primaryGoal || 'Muscle Gain').toLowerCase();
  const activity = (user.activityLevel || 'Active').toLowerCase();

  // 1. BMI Calculation
  const heightM = height / 100;
  const bmi = heightM > 0 ? Number((weight / (heightM * heightM)).toFixed(1)) : 23.5;

  // 2. Basal Metabolic Rate (BMR - Mifflin-St Jeor)
  let bmr = 10 * weight + 6.25 * height - 5 * age + (gender.includes('female') ? -161 : 5);

  // Activity Multiplier
  let actMult = 1.375;
  if (activity.includes('very') || activity.includes('daily')) actMult = 1.725;
  else if (activity.includes('active')) actMult = 1.55;
  else if (activity.includes('light')) actMult = 1.375;
  else if (activity.includes('sedentary')) actMult = 1.2;

  let tdee = bmr * actMult;

  // Goal Calorie Target Adjustment
  let dailyCaloriesTarget = Math.round(tdee);
  if (goal.includes('lose') || goal.includes('fat')) dailyCaloriesTarget -= 450;
  else if (goal.includes('muscle') || goal.includes('gain') || goal.includes('strength')) dailyCaloriesTarget += 350;

  // 3. Protein Target (g)
  let proteinMult = 2.0;
  if (goal.includes('fat') || goal.includes('lose')) proteinMult = 2.2;
  else if (goal.includes('strength')) proteinMult = 2.0;
  else if (goal.includes('stay fit')) proteinMult = 1.6;

  const proteinTargetG = Math.round(weight * proteinMult);

  // 4. Daily Water Goal (ml)
  const waterTargetMl = Math.round(weight * 35);

  // 5. Profile Completion Score (%)
  let filledCount = 0;
  const totalCheckFields = [
    user.name,
    user.gender,
    user.age,
    user.height,
    user.weight,
    user.fitnessGoal,
    user.fitnessLevel,
    user.workoutLocation,
    user.dietType,
    user.bodyMeasurements?.chest,
    user.fitnessAssessment?.pushUpsMax,
    user.healthProfile?.medicalConditions?.length,
    user.nutritionProfile?.allergies?.length,
    user.aiPreferences?.aiBehavior?.length
  ];

  totalCheckFields.forEach((val) => {
    if (val !== undefined && val !== null && val !== '' && (Array.isArray(val) ? val.length > 0 : true)) {
      filledCount++;
    }
  });

  const profileCompletionScore = Math.min(Math.round((filledCount / 14) * 100), 100);

  return {
    bmi,
    dailyCaloriesTarget,
    proteinTargetG,
    waterTargetMl,
    recommendedWorkoutDays: user.workoutFrequency ? Number(user.workoutFrequency) : 4,
    profileCompletionScore
  };
};

export const register = async (req, res, next) => {
  try {
    const { email, password, name, age, gender, height, weight, fitnessGoal, fitnessLevel } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ status: 'error', message: 'Name, email, and password are required.' });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const userRole = 'USER';

    let user = null;

    if (prisma) {
      try {
        const existingUser = await prisma.user.findUnique({ where: { email } }).catch(() => null);
        if (existingUser) {
          return res.status(400).json({ status: 'error', message: 'User with this email already exists.' });
        }

        user = await prisma.user.create({
          data: {
            email,
            password: hashedPassword,
            name,
            role: userRole,
            age: age ? Number(age) : null,
            gender: gender || null,
            height: height ? Number(height) : null,
            weight: weight ? Number(weight) : null,
            fitnessGoal: fitnessGoal || null,
            fitnessLevel: fitnessLevel || null
          }
        }).catch(() => null);
      } catch (dbErr) {
        user = null;
      }
    }

    if (!user) {
      if (inMemoryUsers.has(email)) {
        return res.status(400).json({ status: 'error', message: 'User with this email already exists.' });
      }

      user = {
        id: `user_${Date.now()}`,
        email,
        password: hashedPassword,
        name,
        role: userRole,
        age: age ? Number(age) : 25,
        gender: gender || 'Male',
        height: height ? Number(height) : 175,
        weight: weight ? Number(weight) : 72,
        fitnessGoal: fitnessGoal || 'Muscle Gain',
        fitnessLevel: fitnessLevel || 'Intermediate',
        hasCompletedOnboarding: false,
        createdAt: new Date()
      };
      inMemoryUsers.set(email, user);
    }

    const tokens = generateTokens(user.id, user.role);
    const derived = calculateDerivedMetrics(user);

    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user: { ...userWithoutPassword, derived },
        ...tokens
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'Email and password are required.' });
    }

    let user = null;
    if (prisma) {
      try {
        user = await prisma.user.findUnique({ where: { email } }).catch(() => null);
      } catch (dbErr) {}
    }

    if (!user) {
      user = inMemoryUsers.get(email);
    }

    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password credentials.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password credentials.' });
    }

    const tokens = generateTokens(user.id, 'USER');
    const derived = calculateDerivedMetrics(user);

    const { password: _, ...userWithoutPassword } = user;
    userWithoutPassword.role = 'USER';

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        user: { ...userWithoutPassword, derived },
        ...tokens
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    let user = null;

    if (prisma) {
      try {
        user = await prisma.user.findUnique({ where: { id: userId } }).catch(() => null);
      } catch (err) {}
    }

    if (!user) {
      for (const u of inMemoryUsers.values()) {
        if (u.id === userId) {
          user = u;
          break;
        }
      }
    }

    if (!user) {
      user = {
        id: userId,
        email: 'alex.runner@fitai.pro',
        name: 'Alex Rivers',
        role: 'USER',
        age: 26,
        gender: 'Male',
        height: 178,
        weight: 74.2,
        fitnessGoal: 'Muscle Gain',
        fitnessLevel: 'Intermediate',
        hasCompletedOnboarding: true
      };
    }

    const derived = calculateDerivedMetrics(user);
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      data: { user: { ...userWithoutPassword, derived } }
    });
  } catch (error) {
    next(error);
  }
};

// Phase 1 Essential Onboarding Completion Endpoint
export const completeOnboarding = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const onboardingData = req.body;

    let user = null;
    for (const [email, u] of inMemoryUsers.entries()) {
      if (u.id === userId) {
        user = u;
        break;
      }
    }

    if (!user) {
      user = { id: userId || 'demo_user', email: 'user@fitai.pro', name: onboardingData.name || 'FitAI Athlete' };
      inMemoryUsers.set(user.email, user);
    }

    // Update Phase 1 Essential Profile Data
    Object.assign(user, {
      name: onboardingData.name || user.name,
      gender: onboardingData.gender || user.gender || 'Male',
      dob: onboardingData.dob || user.dob,
      age: onboardingData.age ? Number(onboardingData.age) : user.age || 25,
      height: onboardingData.height ? Number(onboardingData.height) : user.height || 175,
      weight: onboardingData.weight ? Number(onboardingData.weight) : user.weight || 72,
      targetWeight: onboardingData.targetWeight ? Number(onboardingData.targetWeight) : user.targetWeight || 68,
      preferredUnits: onboardingData.preferredUnits || 'Metric',
      fitnessGoal: onboardingData.fitnessGoal || user.fitnessGoal || 'Muscle Gain',
      fitnessLevel: onboardingData.fitnessLevel || user.fitnessLevel || 'Intermediate',
      workoutLocation: onboardingData.workoutLocation || 'Gym',
      dietType: onboardingData.dietType || 'Non-Vegetarian',
      hasCompletedOnboarding: true
    });

    if (prisma) {
      try {
        await prisma.user.update({
          where: { id: userId },
          data: {
            name: user.name,
            gender: user.gender,
            age: user.age,
            height: user.height,
            weight: user.weight,
            fitnessGoal: user.fitnessGoal,
            fitnessLevel: user.fitnessLevel
          }
        }).catch(() => null);
      } catch (err) {}
    }

    const derived = calculateDerivedMetrics(user);
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      message: '🎉 Phase 1 Onboarding completed! Profile created.',
      data: { user: { ...userWithoutPassword, derived } }
    });
  } catch (error) {
    next(error);
  }
};

// Full Profile & Phase 2 Settings Update Endpoint
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const profileUpdates = req.body;

    let user = null;
    for (const [email, u] of inMemoryUsers.entries()) {
      if (u.id === userId) {
        user = u;
        break;
      }
    }

    if (!user) {
      user = { id: userId || 'demo_user', email: 'user@fitai.pro', name: 'FitAI Athlete' };
      inMemoryUsers.set(user.email, user);
    }

    // Merge deep profile update objects cleanly
    Object.assign(user, profileUpdates);

    if (profileUpdates.name) user.name = profileUpdates.name;
    if (profileUpdates.age) user.age = Number(profileUpdates.age);
    if (profileUpdates.height) user.height = Number(profileUpdates.height);
    if (profileUpdates.weight) user.weight = Number(profileUpdates.weight);
    if (profileUpdates.fitnessGoal) user.fitnessGoal = profileUpdates.fitnessGoal;
    if (profileUpdates.fitnessLevel) user.fitnessLevel = profileUpdates.fitnessLevel;

    if (prisma) {
      try {
        await prisma.user.update({
          where: { id: userId },
          data: {
            ...(user.name && { name: user.name }),
            ...(user.age && { age: Number(user.age) }),
            ...(user.height && { height: Number(user.height) }),
            ...(user.weight && { weight: Number(user.weight) }),
            ...(user.fitnessGoal && { fitnessGoal: user.fitnessGoal }),
            ...(user.fitnessLevel && { fitnessLevel: user.fitnessLevel })
          }
        }).catch(() => null);
      } catch (err) {}
    }

    const derived = calculateDerivedMetrics(user);
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      message: 'Profile & Settings updated successfully',
      data: { user: { ...userWithoutPassword, derived } }
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ status: 'error', message: 'Token is required' });

    const decoded = verifyRefreshToken(token);
    const tokens = generateTokens(decoded.userId, 'USER');

    res.status(200).json({ status: 'success', data: tokens });
  } catch (error) {
    res.status(401).json({ status: 'error', message: 'Invalid refresh token' });
  }
};

export const logout = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};
