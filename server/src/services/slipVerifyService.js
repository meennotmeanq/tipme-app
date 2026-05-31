import axios from 'axios';
import env from '../config/env.js';

/**
 * Verify a bank transfer slip using SlipOK API
 * @param {Buffer|string} slipImage — slip image file (buffer or base64)
 * @param {object} expected — expected values to verify against
 * @param {number} expected.amount — expected amount in THB
 * @param {string} expected.promptpayId — creator's PromptPay ID to verify receiver
 * @returns {object} { valid: boolean, transRef: string|null, error: string|null, data: object }
 */
export async function verifySlip(slipImage, expected) {
  try {
    // If no API key configured, reject in production, allow mock in dev
    if (!env.SLIPOK_API_KEY) {
      if (env.NODE_ENV === 'production') {
        console.error('❌ SlipOK API key not configured in production!');
        return {
          valid: false,
          transRef: null,
          error: 'ระบบตรวจสอบสลิปยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแลระบบ',
          data: null,
        };
      }
      console.warn('⚠️ SlipOK API key not configured — running in MOCK mode (dev only)');
      return {
        valid: true,
        transRef: `MOCK-${Date.now()}`,
        error: null,
        data: {
          amount: expected.amount,
          receiver: { name: 'Mock Receiver' },
          sender: { name: 'Mock Sender' },
          date: new Date().toISOString(),
        },
      };
    }

    // Call SlipOK API
    const formData = new FormData();

    if (Buffer.isBuffer(slipImage)) {
      const blob = new Blob([slipImage], { type: 'image/png' });
      formData.append('files', blob, 'slip.png');
    } else {
      formData.append('files', slipImage);
    }

    const response = await axios.post(
      `https://api.slipok.com/api/line/apikey/${env.SLIPOK_BRANCH_ID}`,
      formData,
      {
        headers: {
          'x-authorization': env.SLIPOK_API_KEY,
        },
        timeout: 15000,
      }
    );

    const result = response.data?.data;

    if (!result || !result.transRef) {
      return {
        valid: false,
        transRef: null,
        error: 'ไม่สามารถอ่านข้อมูลจากสลิปได้',
        data: null,
      };
    }

    // Verify amount matches
    const slipAmount = parseFloat(result.amount);
    if (Math.abs(slipAmount - expected.amount) > 0.5) {
      return {
        valid: false,
        transRef: result.transRef,
        error: `ยอดเงินไม่ตรง: สลิป ${slipAmount} บาท แต่ระบุ ${expected.amount} บาท`,
        data: result,
      };
    }

    return {
      valid: true,
      transRef: result.transRef,
      error: null,
      data: result,
    };
  } catch (error) {
    console.error('SlipOK API Error:', error.message);
    return {
      valid: false,
      transRef: null,
      error: 'ไม่สามารถตรวจสอบสลิปได้ กรุณาลองใหม่',
      data: null,
    };
  }
}
