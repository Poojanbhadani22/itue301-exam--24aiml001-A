require('dotenv').config();

const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Gateway', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara North', city: 'Vadodara', pincode: '390001', isOperational: false },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded ${hubs.length} hubs`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Hub seeding failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
