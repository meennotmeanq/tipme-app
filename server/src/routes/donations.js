import { Router } from 'express';
import multer from 'multer';
import validator from 'validator';
import prisma from '../config/db.js';
import { authenticate } from '../middleware/auth.js';
import { donationLimiter } from '../middleware/rateLimiter.js';
import { generatePromptPayQR } from '../services/qrService.js';
import { verifySlip } from '../services/slipVerifyService.js';
import { notifyNewDonation } from '../services/notificationService.js';

const sanitize = (str) => str ? validator.escape(String(str).trim()) : str;

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/donations — Create a new donation (public)
router.post('/', donationLimiter, async (req, res, next) => {
  try {
    const { creatorId, donorName, amount, message } = req.body;

    if (!creatorId || !amount) {
      return res.status(400).json({ error: 'กรุณาระบุ creator และจำนวนเงิน' });
    }

    const parsedAmount = parseInt(amount);
    if (isNaN(parsedAmount) || parsedAmount < 1) {
      return res.status(400).json({ error: 'จำนวนเงินไม่ถูกต้อง' });
    }

    // Check creator exists and has promptpay
    const creator = await prisma.user.findUnique({
      where: { id: creatorId },
      select: { id: true, minDonation: true, promptpayId: true, promptpayName: true },
    });

    if (!creator) {
      return res.status(404).json({ error: 'ไม่พบ Creator' });
    }

    if (!creator.promptpayId) {
      return res.status(400).json({ error: 'Creator ยังไม่ได้ตั้งค่า PromptPay' });
    }

    if (parsedAmount < creator.minDonation) {
      return res.status(400).json({ error: `จำนวนเงินขั้นต่ำคือ ${creator.minDonation} บาท` });
    }

    // Create donation record
    const donation = await prisma.donation.create({
      data: {
        creatorId,
        donorName: sanitize(donorName) || 'Anonymous',
        amount: parsedAmount,
        message: sanitize(message) || null,
        status: 'PENDING',
      },
    });

    // Generate PromptPay QR
    const qrPayload = generatePromptPayQR(creator.promptpayId, parsedAmount);

    res.status(201).json({
      donation,
      qrPayload,
      promptpayName: creator.promptpayName,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/donations/:id/verify — Upload slip and verify
router.post('/:id/verify', donationLimiter, upload.single('slip'), async (req, res, next) => {
  try {
    const { id } = req.params;

    const donation = await prisma.donation.findUnique({
      where: { id },
      include: { creator: { select: { id: true, promptpayId: true, ttsEnabled: true } } },
    });

    if (!donation) {
      return res.status(404).json({ error: 'ไม่พบรายการโดเนท' });
    }

    if (donation.status === 'COMPLETED') {
      return res.status(400).json({ error: 'รายการนี้ตรวจสอบแล้ว' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'กรุณาอัปโหลดสลิป' });
    }

    // Update status to VERIFYING
    await prisma.donation.update({
      where: { id },
      data: { status: 'VERIFYING' },
    });

    // Verify slip
    const result = await verifySlip(req.file.buffer, {
      amount: donation.amount,
      promptpayId: donation.creator.promptpayId,
    });

    if (!result.valid) {
      await prisma.donation.update({
        where: { id },
        data: { status: 'REJECTED' },
      });
      return res.status(400).json({ error: result.error || 'สลิปไม่ถูกต้อง' });
    }

    // Check for reused slip
    if (result.transRef) {
      const existingSlip = await prisma.donation.findFirst({
        where: {
          slipTransRef: result.transRef,
          id: { not: id },
          status: 'COMPLETED',
        },
      });

      if (existingSlip) {
        await prisma.donation.update({
          where: { id },
          data: { status: 'REJECTED' },
        });
        return res.status(400).json({ error: 'สลิปนี้เคยใช้แล้ว' });
      }
    }

    // Mark as completed
    const completedDonation = await prisma.donation.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        slipTransRef: result.transRef,
        verifiedAt: new Date(),
      },
    });

    // Update creator's total received and goal progress
    await prisma.user.update({
      where: { id: donation.creatorId },
      data: { 
        totalReceived: { increment: donation.amount },
        goalCurrent: { increment: donation.amount }
      },
    });

    // Send real-time notification
    notifyNewDonation(donation.creatorId, completedDonation);

    res.json({ donation: completedDonation, message: 'โดเนทสำเร็จ! ขอบคุณครับ 🎉' });
  } catch (error) {
    next(error);
  }
});

// GET /api/donations — Get donations for current user (protected)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [donations, total] = await Promise.all([
      prisma.donation.findMany({
        where: { creatorId: req.user.id, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.donation.count({
        where: { creatorId: req.user.id, status: 'COMPLETED' },
      }),
    ]);

    res.json({
      donations,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/donations/recent/:userId — Recent donations (public, for alert overlay)
router.get('/recent/:userId', async (req, res, next) => {
  try {
    const donations = await prisma.donation.findMany({
      where: { creatorId: req.params.userId, status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        donorName: true,
        amount: true,
        message: true,
        createdAt: true,
      },
    });

    res.json({ donations });
  } catch (error) {
    next(error);
  }
});

export default router;
