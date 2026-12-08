const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

// Shared in-memory cache with 60-second TTL
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Returns all hubs, serving from node-cache when warm (X-Cache: HIT/MISS).
 */
async function getHubs(req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Toggles a hub's isOperational flag (agent only) and invalidates cached hubs.
 */
async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
}

module.exports = { getHubs, toggleHubOperational };
