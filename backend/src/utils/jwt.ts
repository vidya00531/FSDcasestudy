import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { UserPayload } from '../types/index.js';

export const generateToken = (payload: UserPayload): string => {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '24h' });
};

export const verifyToken = (token: string): UserPayload => {
  return jwt.verify(token, ENV.JWT_SECRET) as UserPayload;
};
