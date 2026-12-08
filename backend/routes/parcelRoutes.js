const crypto = require('node:crypto');
const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard', receiverName } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }
    const customer = await Customer.findById(req.user.id).select('email');
    if (!customer) return res.status(401).json({ success: false, message: 'Customer account not found' });

    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
    const parcel = await Parcel.create({
      trackingId: `SP${Date.now()}${crypto.randomInt(1000, 10000)}`,
      customerId: req.user.id,
      originHubId,
      ...(receiverName ? { receiverName: receiverName.trim() } : {}),
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
    });
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer.email,
    });
    return res.status(201).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

router.get('/', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('customerId', 'name')
      .populate('originHubId', 'name city')
      .lean();
    return res.status(200).json({ success: true, parcels });
  } catch (error) {
    return next(error);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    return res.status(200).json({ success: true, parcels });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const currentIndex = FLOW.indexOf(parcel.status);
    const requestedStatus = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body.status
      : undefined;
    const nextIndex = FLOW.indexOf(requestedStatus);
    if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Parcel status must advance by exactly one step' });
    }
    parcel.status = requestedStatus;
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
