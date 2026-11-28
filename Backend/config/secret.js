// signing secret for login tokens
import crypto from 'crypto';

export const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex');

if (!process.env.JWT_SECRET) {
  console.log('JWT_SECRET not set: logins end when the server restarts');
}
