module.exports = function validateParcel(req, res, next) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { destinationCity, weightKg, serviceType, originHubId, receiverName } = body;

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required' });
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be between 0.1 and 30' });
  }
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  if (typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({ success: false, message: 'originHubId is required' });
  }
  if (receiverName !== undefined && (typeof receiverName !== 'string' || !receiverName.trim())) {
    return res.status(400).json({ success: false, message: 'receiverName must be a non-empty string when provided' });
  }
  if (!/^[a-f\d]{24}$/i.test(originHubId)) {
    return res.status(400).json({ success: false, message: 'originHubId must be a valid ID' });
  }

  return next();
};
