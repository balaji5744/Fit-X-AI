import bcrypt from 'bcryptjs';
import prisma from '../database/prisma.js';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.util.js';

// In-Memory Fallback User Store when DB is offline during early development
const inMemoryUsers = new Map();
const inMemoryRefreshTokens = new Set();

const normalizeRole = () => 'USER';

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
        const existingUser = await prisma.user.findUnique({ where: { email } });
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
        });
      } catch (dbErr) {
        console.warn('⚠️ Prisma DB offline during register, using dev store:', dbErr.message);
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
        gender: gender || 'Not Specified',
        height: height ? Number(height) : 175,
        weight: weight ? Number(weight) : 70,
        fitnessGoal: fitnessGoal || 'Muscle Hypertrophy',
        fitnessLevel: fitnessLevel || 'Intermediate',
        createdAt: new Date()
      };
      inMemoryUsers.set(email, user);
    }

    const tokens = generateTokens(user.id, user.role);

    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user: userWithoutPassword,
        ...tokens
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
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
        user = await prisma.user.findUnique({ where: { email } });
      } catch (dbErr) {
        console.warn('⚠️ Prisma DB offline during login, using dev store');
      }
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

    const { password: _, ...userWithoutPassword } = user;
    userWithoutPassword.role = 'USER';

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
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
        user = await prisma.user.findUnique({ where: { id: userId } });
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
      return res.status(404).json({ status: 'error', message: 'User account not found.' });
    }

    const { password: _, ...userWithoutPassword } = user;
    userWithoutPassword.role = 'USER';

    res.status(200).json({
      status: 'success',
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ status: 'error', message: 'Refresh token is required.' });
    }

    const decoded = verifyRefreshToken(token);
    const tokens = generateTokens(decoded.userId, 'USER');

    res.status(200).json({
      status: 'success',
      data: tokens
    });
  } catch (error) {
    res.status(401).json({ status: 'error', message: 'Invalid or expired refresh token.' });
  }
};

export const logout = async (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { name, age, height, weight, fitnessGoal, fitnessLevel } = req.body;

    let updatedUser = null;

    if (prisma) {
      try {
        updatedUser = await prisma.user.update({
          where: { id: userId },
          data: {
            ...(name && { name }),
            ...(age && { age: Number(age) }),
            ...(height && { height: Number(height) }),
            ...(weight && { weight: Number(weight) }),
            ...(fitnessGoal && { fitnessGoal }),
            ...(fitnessLevel && { fitnessLevel }),
            role: 'USER'
          }
        });
      } catch (err) {}
    }

    if (!updatedUser) {
      for (const [email, u] of inMemoryUsers.entries()) {
        if (u.id === userId) {
          u.name = name || u.name;
          u.age = age ? Number(age) : u.age;
          u.height = height ? Number(height) : u.height;
          u.weight = weight ? Number(weight) : u.weight;
          u.fitnessGoal = fitnessGoal || u.fitnessGoal;
          u.fitnessLevel = fitnessLevel || u.fitnessLevel;
          u.role = 'USER';
          updatedUser = u;
          break;
        }
      }
    }

    const { password: _, ...userWithoutPassword } = updatedUser || {};
    userWithoutPassword.role = 'USER';

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    next(error);
  }
};
