// Admin user model with password hashing
import mongoose from 'mongoose';
import crypto from 'crypto';

const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: 3
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  role: {
    type: String,
    enum: ['admin', 'first_responder'],
    default: 'first_responder'                                              
  },
  adminKey: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  collection: 'admins'
});

// hash password before save
adminSchema.pre('save', function (next) {
  if (!this.isModified('password')) return next();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(this.password, salt, 100000, 64, 'sha512').toString('hex');
  this.password = `${salt}:${hash}`;
  next();
});

// check password match
adminSchema.methods.comparePassword = function (candidatePassword) {
  const [salt, hash] = this.password.split(':');
  const candidateHash = crypto.pbkdf2Sync(candidatePassword, salt, 100000, 64, 'sha512').toString('hex');
  return hash === candidateHash;
};

const Admin = mongoose.model('Admin', adminSchema);

// create the first admin from .env values
Admin.seedAdmin = async function () {
  const username = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
  const { ADMIN_PASSWORD, ADMIN_KEY } = process.env;
  if (await this.findOne({ username })) return;
  if (!ADMIN_PASSWORD || !ADMIN_KEY || ADMIN_PASSWORD.length < 8 || ADMIN_KEY.length < 8) {
    console.log('No admin account yet. Set ADMIN_PASSWORD and ADMIN_KEY (8+ characters) in .env');
    return;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const keyHash = crypto.pbkdf2Sync(ADMIN_KEY, salt, 100000, 64, 'sha512').toString('hex');
  await this.create({
    username,
    password: ADMIN_PASSWORD,
    role: 'admin',
    adminKey: `${salt}:${keyHash}`
  });
  console.log(`Admin account created: ${username}`);
};

export default Admin;
