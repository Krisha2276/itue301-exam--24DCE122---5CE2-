const EventEmitter = require('events');

// Custom EventEmitter class for parcel domain events
class ParcelEvents extends EventEmitter {}

// Export one shared singleton instance across the backend
module.exports = new ParcelEvents();
