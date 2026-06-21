import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import validator from 'validator';
import prisma from '../config/db.js';
import { authenticate } from '../middleware/auth.js';
import env from '../config/env.js';
import { emitDonationAlert } from '../config/socket.js';

// Sanitize helper — ป้องกัน XSS
const sanitize = (str) => str ? validator.escape(String(str).trim()) : str;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Allowed file extensions
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

// Configure Multer for local uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    // Force safe extension
    const safeExt = ALLOWED_EXT.includes(ext) ? ext : '.png';
    cb(null, file.fieldname + '-' + uniqueSuffix + safeExt);
  },
});
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype.startsWith('image/') && ALLOWED_EXT.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, GIF, WebP) เท่านั้น'));
    }
  }
});

const router = Router();

// GET /api/users/:username — Public profile (ส่งเฉพาะข้อมูลที่จำเป็น)
router.get('/:username', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username.toLowerCase() },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatar: true,
        bio: true,
        socialLinks: true,
        minDonation: true,
        promptpayId: true,
        promptpayName: true,
        themeColor: true,
        backgroundUrl: true,
        bankName: true,
        bankAccountNo: true,
        bankAccountName: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'ไม่พบผู้ใช้นี้' });
    }

    // Don't expose full promptpay ID to public
    const publicUser = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      bio: user.bio,
      socialLinks: user.socialLinks,
      minDonation: user.minDonation,
      promptpayName: user.promptpayName,
      themeColor: user.themeColor,
      backgroundUrl: user.backgroundUrl,
      hasPromptpay: !!user.promptpayId,
      hasBankAccount: !!(user.bankName && user.bankAccountNo),
      bankName: user.bankName,
      bankAccountNo: user.bankAccountNo,
      bankAccountName: user.bankAccountName,
    };

    res.json({ user: publicUser });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/id/:id — Fetch user by ID for Overlay settings
router.get('/id/:id', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        displayName: true,
        overlayNameColor: true,
        overlayAmountColor: true,
        overlayTextColor: true,
        overlayImage: true,
        overlayActionText: true,
        goalEnabled: true,
        goalTitle: true,
        goalTarget: true,
        goalCurrent: true,
        goalColor: true,
        goalBgColor: true,
        goalTextColor: true,
        goalThickness: true,
        goalBorderStyle: true,
        goalAnimation: true,
        ttsEnabled: true,
        ttsVoice: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'ไม่พบผู้ใช้นี้' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/profile — Update own profile (protected)
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const {
      displayName,
      bio,
      socialLinks,
      minDonation,
      promptpayId,
      promptpayName,
      alertSound,
      alertAnimation,
      ttsEnabled,
      ttsVoice,
      themeColor,
      backgroundUrl,
      avatar,
      overlayNameColor,
      overlayAmountColor,
      overlayTextColor,
      overlayImage,
      overlayActionText,
      goalEnabled,
      goalTitle,
      goalTarget,
      goalColor,
      goalBgColor,
      goalTextColor,
      goalThickness,
      goalBorderStyle,
      goalAnimation,
      bankName,
      bankAccountNo,
      bankAccountName,
    } = req.body;

    const updateData = {};
    // Sanitize text inputs ป้องกัน XSS
    if (displayName !== undefined) updateData.displayName = sanitize(displayName);
    if (bio !== undefined) updateData.bio = sanitize(bio);
    if (socialLinks !== undefined) updateData.socialLinks = socialLinks;
    if (minDonation !== undefined) updateData.minDonation = Math.max(1, parseInt(minDonation));
    if (promptpayId !== undefined) updateData.promptpayId = promptpayId;
    if (promptpayName !== undefined) updateData.promptpayName = sanitize(promptpayName);
    if (alertSound !== undefined) updateData.alertSound = alertSound;
    if (alertAnimation !== undefined) updateData.alertAnimation = alertAnimation;
    if (ttsEnabled !== undefined) updateData.ttsEnabled = ttsEnabled;
    if (ttsVoice !== undefined) updateData.ttsVoice = ttsVoice;
    if (themeColor !== undefined) updateData.themeColor = themeColor;
    if (backgroundUrl !== undefined) updateData.backgroundUrl = backgroundUrl;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (overlayNameColor !== undefined) updateData.overlayNameColor = overlayNameColor;
    if (overlayAmountColor !== undefined) updateData.overlayAmountColor = overlayAmountColor;
    if (overlayTextColor !== undefined) updateData.overlayTextColor = overlayTextColor;
    if (overlayImage !== undefined) updateData.overlayImage = overlayImage;
    if (overlayActionText !== undefined) updateData.overlayActionText = sanitize(overlayActionText);
    if (goalEnabled !== undefined) updateData.goalEnabled = goalEnabled;
    if (goalTitle !== undefined) updateData.goalTitle = sanitize(goalTitle);
    if (goalTarget !== undefined) updateData.goalTarget = goalTarget;
    if (goalColor !== undefined) updateData.goalColor = goalColor;
    if (goalBgColor !== undefined) updateData.goalBgColor = goalBgColor;
    if (goalTextColor !== undefined) updateData.goalTextColor = goalTextColor;
    if (goalThickness !== undefined) updateData.goalThickness = goalThickness;
    if (goalBorderStyle !== undefined) updateData.goalBorderStyle = goalBorderStyle;
    if (goalAnimation !== undefined) updateData.goalAnimation = goalAnimation;
    if (bankName !== undefined) updateData.bankName = sanitize(bankName);
    if (bankAccountNo !== undefined) updateData.bankAccountNo = bankAccountNo;
    if (bankAccountName !== undefined) updateData.bankAccountName = sanitize(bankAccountName);

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatar: true,
        bio: true,
        socialLinks: true,
        minDonation: true,
        promptpayId: true,
        promptpayName: true,
        totalReceived: true,
        alertSound: true,
        alertAnimation: true,
        ttsEnabled: true,
        ttsVoice: true,
        themeColor: true,
        backgroundUrl: true,
        overlayNameColor: true,
        overlayAmountColor: true,
        overlayTextColor: true,
        overlayImage: true,
        overlayActionText: true,
        goalEnabled: true,
        goalTitle: true,
        goalTarget: true,
        goalCurrent: true,
        goalColor: true,
        goalBgColor: true,
        goalTextColor: true,
        goalThickness: true,
        goalBorderStyle: true,
        goalAnimation: true,
        bankName: true,
        bankAccountNo: true,
        bankAccountName: true,
      },
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/profile/reset-goal — Reset goalCurrent to 0
router.post('/profile/reset-goal', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { goalCurrent: 0 },
    });
    res.json({ success: true, goalCurrent: user.goalCurrent });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/profile/upload — Upload image (avatar, background, overlayImage)
router.post('/profile/upload', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'ไม่พบไฟล์ที่อัปโหลด' });
    }

    const fileUrl = `${env.serverUrl || 'http://localhost:4000'}/uploads/${req.file.filename}`;

    res.json({ url: fileUrl });
  } catch (error) {
    console.error('Error in profile picture upload:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ' });
  }
});

// POST /api/users/profile/test-alert
router.post('/profile/test-alert', authenticate, async (req, res, next) => {
  try {
    const dummyDonation = {
      id: 'test-donation-' + Date.now(),
      donorName: 'TestUser',
      amount: 100,
      message: 'นี่คือข้อความทดสอบเสียงพูดและการแจ้งเตือนระบบ',
      status: 'COMPLETED',
      createdAt: new Date()
    };

    emitDonationAlert(req.user.id, dummyDonation);
    res.json({ success: true, message: 'ส่งข้อความทดสอบแล้ว' });
  } catch (error) {
    next(error);
  }
});

export default router;
