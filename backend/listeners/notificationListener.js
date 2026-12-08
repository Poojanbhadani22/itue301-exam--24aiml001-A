const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', (parcel) => {
  void (async () => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()} ${parcel.trackingId} -> ${parcel.customerEmail}`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${new Date().toISOString()} ${parcel.trackingId}: SMS sent to ${parcel.customerEmail}`);
    } catch (error) {
      console.error(`[NOTIFY] failed ${new Date().toISOString()} ${parcel.trackingId}:`, error.message);
    }
  })();
});
