const EventEmitter = require('node:events');

class ParcelEventBus extends EventEmitter {}

module.exports = new ParcelEventBus();
