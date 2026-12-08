/**
 * Generate a unique parcel tracking ID: SP + timestamp + 3 random digits.
 */
function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

module.exports = generateTrackingId;
