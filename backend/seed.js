const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = 'mongodb://localhost:27017/meeting-minds';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { type: String, enum: ['admin', 'employee'], default: 'employee' },
  isActive: { type: Boolean, default: false },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
  organizationId: { type: String },
  presenceStatus: { type: String, enum: ['online', 'away', 'offline'], default: 'offline' }
}, { timestamps: true });

const OrgSchema = new mongoose.Schema({
  orgId: { type: String, required: true },
  organizationName: { type: String, required: true },
  adminId: { type: String, required: true },
  departments: { type: [String], default: [] }
}, { timestamps: true });

const UserModel = mongoose.model('User', UserSchema);
const OrgModel = mongoose.model('Organization', OrgSchema);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to DB');

    await UserModel.deleteMany({ email: { $in: ['admin@meetingminds.com', 'employee@meetingminds.com'] } });
    
    // Check if an org exists, otherwise create one
    let org = await OrgModel.findOne();
    if (!org) {
      org = await OrgModel.create({
        orgId: 'TEST-ORG-123',
        organizationName: 'Testing Org',
        adminId: 'mock-admin-id'
      });
      console.log('Created Organization');
    }

    const hashedPassword = await bcrypt.hash('MeetingMinds2024!', 12);

    const admin = await UserModel.create({
      name: 'Admin User',
      email: 'admin@meetingminds.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      authProvider: 'local',
      status: 'active',
      organizationId: org._id.toString(),
      presenceStatus: 'offline'
    });
    console.log('Created Admin User: admin@meetingminds.com / MeetingMinds2024!');

    const employee = await UserModel.create({
      name: 'Employee User',
      email: 'employee@meetingminds.com',
      password: hashedPassword,
      role: 'employee',
      isActive: true,
      authProvider: 'local',
      status: 'active',
      organizationId: org._id.toString(),
      presenceStatus: 'offline'
    });
    console.log('Created Employee User: employee@meetingminds.com / MeetingMinds2024!');

  } catch (err) {
    console.error('Error seeding DB:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from DB');
  }
}

seed();
