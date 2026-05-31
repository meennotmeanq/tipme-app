import { emitDonationAlert } from '../config/socket.js';

/**
 * Send donation notification to creator via Socket.IO
 */
export function notifyNewDonation(creatorId, donation) {
  const alertData = {
    id: donation.id,
    donorName: donation.donorName,
    amount: donation.amount,
    message: donation.message,
    createdAt: donation.createdAt,
  };

  emitDonationAlert(creatorId, alertData);
}
