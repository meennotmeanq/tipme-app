import generatePayload from 'promptpay-qr';

/**
 * Generate PromptPay QR payload string
 * @param {string} promptpayId — phone number or national ID
 * @param {number} amount — amount in THB
 * @returns {string} QR payload string (for qrcode library to render)
 */
export function generatePromptPayQR(promptpayId, amount) {
  // promptpay-qr expects the ID without dashes
  const cleanId = promptpayId.replace(/-/g, '');
  const payload = generatePayload(cleanId, { amount });
  return payload;
}
