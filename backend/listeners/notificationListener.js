const parcelEvents = require('../events/parcelEvents');

/**
 * Listen for parcel-booked events and simulate an asynchronous 2-second SMS notification.
 * Errors are caught and logged so background work never crashes the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | Parcel ${trackingId} to ${destinationCity} (${email})`
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} | Parcel ${trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
