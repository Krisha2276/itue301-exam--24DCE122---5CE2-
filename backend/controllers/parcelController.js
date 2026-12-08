const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const calcCharge = require('../utils/calcCharge');
const generateTrackingId = require('../utils/generateTrackingId');

// Allowed forward-only parcel status progression
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

/**
 * POST /api/v1/parcels
 * Books a parcel for the logged-in customer, responds 201 immediately, then emits parcel-booked.
 */
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    // Verify origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    // Always recompute charge on server and ignore any client-supplied value
    const charge = calcCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
    });

    const customer = await Customer.findById(req.user.id).select('email');

    // Send 201 before emitting async notification event
    res.status(201).json({ success: true, parcel });

    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : '',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/parcels/my
 * Returns parcels for the authenticated customer, sorted newest first with hub details.
 */
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancels a booked parcel; only the parcel owner may cancel it.
 */
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcel',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status "booked" can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/status
 * Advances a parcel exactly +1 step in FLOW (agent only).
 * Accepts optional { status } in body (validated strictly) or auto-advances to next step.
 */
async function updateParcelStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from status "${parcel.status}"`,
      });
    }

    const requestedStatus = req.body && req.body.status;
    let nextStatus = FLOW[currentIndex + 1];

    if (requestedStatus !== undefined) {
      const requestedIndex = FLOW.indexOf(requestedStatus);
      if (requestedIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${parcel.status}" to "${requestedStatus}". Next allowed status is "${nextStatus}"`,
        });
      }
      nextStatus = requestedStatus;
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

module.exports = { bookParcel, getMyParcels, cancelParcel, updateParcelStatus };
