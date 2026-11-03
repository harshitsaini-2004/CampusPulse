const QRCode = require('qrcode');
const env = require('../config/env');

/**
 * Generates QR code target payload/URL for an equipment item.
 * Direct complaint URL format:
 * ${CLIENT_URL}/student/new-complaint?equipmentId=...&serialNo=...&building=...&floor=...&room=...
 */
const getEquipmentQRUrl = (equipment) => {
  const baseUrl = env.CLIENT_URL || 'http://localhost:5173';
  const params = new URLSearchParams({
    equipmentId: equipment._id.toString(),
    serialNo: equipment.serialNo,
    name: equipment.name,
    type: equipment.type,
    building: equipment.location?.building || '',
    floor: equipment.location?.floor || '',
    room: equipment.location?.room || '',
  });

  return `${baseUrl}/student/new-complaint?${params.toString()}`;
};

/**
 * Generate Base64 Data URL for QR Code
 */
const generateQRCodeDataURL = async (equipment) => {
  const qrTarget = getEquipmentQRUrl(equipment);

  const qrOptions = {
    errorCorrectionLevel: 'H', // High error correction for printable stickers
    type: 'image/png',
    quality: 0.95,
    margin: 2,
    color: {
      dark: '#1e1b4b', // Deep indigo brand color
      light: '#ffffff',
    },
    width: 320,
  };

  return await QRCode.toDataURL(qrTarget, qrOptions);
};

/**
 * Generate Raw Buffer for QR Code (for direct PNG download endpoint)
 */
const generateQRCodeBuffer = async (equipment) => {
  const qrTarget = getEquipmentQRUrl(equipment);

  const qrOptions = {
    errorCorrectionLevel: 'H',
    type: 'png',
    margin: 2,
    width: 500,
    color: {
      dark: '#1e1b4b',
      light: '#ffffff',
    },
  };

  return await QRCode.toBuffer(qrTarget, qrOptions);
};

module.exports = {
  getEquipmentQRUrl,
  generateQRCodeDataURL,
  generateQRCodeBuffer,
};
