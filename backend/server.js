require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandlers');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/notificationListener');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI and JWT_SECRET must be configured in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => console.log(`SwiftParcel API listening on port ${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start SwiftParcel API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
