require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const SEED_HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat South Hub', city: 'Surat', pincode: '395001', isOperational: false },
];

/**
 * Seed initial hubs, one agent, and one customer without creating duplicates on re-run.
 */
async function seed() {
  try {
    await connectDB();

    for (const hubData of SEED_HUBS) {
      const exists = await Hub.findOne({ pincode: hubData.pincode });
      if (!exists) {
        await Hub.create(hubData);
        console.log(`Seeded hub: ${hubData.name}`);
      } else {
        console.log(`Hub already exists: ${hubData.name}`);
      }
    }

    const agentEmail = 'agent@swift.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'Swift Delivery Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded agent: agent@swift.com / Agent@123');
    } else {
      console.log('Agent already exists: agent@swift.com');
    }

    const customerEmail = 'customer@swift.com';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Cust@123', 10);
      await Customer.create({
        name: 'Demo Customer',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
      console.log('Seeded customer: customer@swift.com / Cust@123');
    } else {
      console.log('Customer already exists: customer@swift.com');
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
