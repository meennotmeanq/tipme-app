import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import prisma from '../config/db.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบ' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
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
        bankName: true,
        bankAccountNo: true,
        bankAccountName: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'ผู้ใช้ไม่พบ' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token ไม่ถูกต้องหรือหมดอายุ' });
    }
    next(error);
  }
}
