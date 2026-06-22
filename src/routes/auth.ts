import { Router, Request, Response } from 'express';
import { Otp } from '../models/Otp';
import { User } from '../models/User';
import { signToken } from '../middleware/auth';
import { env } from '../config/env';

const router = Router();

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('94')) return `+${digits}`;
  if (digits.startsWith('0')) return `+94${digits.slice(1)}`;
  return `+94${digits}`;
}

function generateOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

router.post('/send-otp', async (req: Request, res: Response) => {
  const { phone } = req.body;
  if (!phone) {
    res.status(400).json({ error: 'Phone number is required' });
    return;
  }

  const normalized = normalizePhone(phone);
  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await Otp.deleteMany({ phone: normalized });
  await Otp.create({ phone: normalized, code, expiresAt });

  if (env.isDev) {
    console.log(`OTP for ${normalized}: ${code}`);
  }

  res.json({
    message: 'OTP sent successfully',
    ...(env.isDev ? { otp: code } : {}),
  });
});

router.post('/verify-otp', async (req: Request, res: Response) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) {
    res.status(400).json({ error: 'Phone and OTP are required' });
    return;
  }

  const normalized = normalizePhone(phone);
  const record = await Otp.findOne({ phone: normalized, code: otp });

  if (!record || record.expiresAt < new Date()) {
    res.status(400).json({ error: 'Invalid or expired OTP' });
    return;
  }

  await Otp.deleteMany({ phone: normalized });

  let user = await User.findOne({ phone: normalized });
  if (!user) {
    user = await User.create({ phone: normalized });
  }

  const token = signToken({ userId: user._id.toString(), phone: normalized });

  res.json({
    token,
    user: {
      id: user._id.toString(),
      phone: user.phone,
      name: user.name,
      totalRides: user.totalRides,
      rating: user.rating,
      promoCount: user.promoCount,
    },
  });
});

export default router;
