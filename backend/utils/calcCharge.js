/**
 * Compute parcel shipping charge in INR.
 * Base: 50 + 20 * weightKg; express multiplier: 1.5; rounded to nearest rupee.
 */
function calcCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    charge = charge * 1.5;
  }
  return Math.round(charge);
}

module.exports = calcCharge;
