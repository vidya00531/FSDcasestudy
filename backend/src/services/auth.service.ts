import { prisma } from '../config/prisma.js';
import { comparePassword } from '../utils/hash.js';
import { generateToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';

export const loginUser = async (email: string, password: string, role: string) => {
  const user = await prisma.user.findFirst({
    where: {
      email,
      role: role as any,
    },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email, password, or role selected');
  }

  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email, password, or role selected');
  }

  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  };

  const token = generateToken(payload);

  return {
    token,
    user: payload,
  };
};

export const getCurrentUserProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User profile not found');
  }

  return user;
};
