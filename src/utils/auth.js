import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getUserFromToken = async (authHeader, jwtSecret) => {
  // console.log(authHeader, 1)
  // console.log(jwtSecret, 2)
  try {
    if (!authHeader) return null;
    let token = authHeader;
    if (token.startsWith('Bearer ')) token = token.slice(7);
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || !decoded.id) return null;
    // fetch fresh user (so role changes are reflected)
    const user = await User.findById(decoded.id).select('-password');
    // console.log(user, 2)
    return user || null;
  } catch (err) {
    return null;
  }
};

export { getUserFromToken };
