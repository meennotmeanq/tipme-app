import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import prisma from '../config/db.js';
import env from '../config/env.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { username, email, password, displayName } = req.body;

    // Validation
    if (!username || !email || !password || !displayName) {
      return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }

    if (username.length < 3 || username.length > 30) {
      return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมี 3-30 ตัวอักษร' });
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return res.status(400).json({ error: 'ชื่อผู้ใช้ใช้ได้เฉพาะ a-z, 0-9, _ และ -' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
    }

    // Check existing user
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
      },
    });

    if (existingUser) {
      if (existingUser.username === username.toLowerCase()) {
        return res.status(409).json({ error: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว' });
      }
      return res.status(409).json({ error: 'อีเมลนี้ถูกใช้แล้ว' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        password: hashedPassword,
        displayName: validator.escape(displayName.trim()),
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatar: true,
      },
    });

    // Generate JWT
    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });

    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'กรุณากรอกอีเมลและรหัสผ่าน' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        bio: user.bio,
        socialLinks: user.socialLinks,
        minDonation: user.minDonation,
        promptpayId: user.promptpayId,
        promptpayName: user.promptpayName,
        totalReceived: user.totalReceived,
        alertSound: user.alertSound,
        alertAnimation: user.alertAnimation,
        ttsEnabled: user.ttsEnabled,
        ttsVoice: user.ttsVoice,
        themeColor: user.themeColor,
        backgroundUrl: user.backgroundUrl,
        overlayNameColor: user.overlayNameColor,
        overlayAmountColor: user.overlayAmountColor,
        overlayTextColor: user.overlayTextColor,
        overlayImage: user.overlayImage,
        overlayActionText: user.overlayActionText,
        goalEnabled: user.goalEnabled,
        goalTitle: user.goalTitle,
        goalTarget: user.goalTarget,
        goalCurrent: user.goalCurrent,
        goalColor: user.goalColor,
        goalBgColor: user.goalBgColor,
        goalTextColor: user.goalTextColor,
        goalThickness: user.goalThickness,
        goalBorderStyle: user.goalBorderStyle,
        bankName: user.bankName,
        bankAccountNo: user.bankAccountNo,
        bankAccountName: user.bankAccountName,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

export default router;
