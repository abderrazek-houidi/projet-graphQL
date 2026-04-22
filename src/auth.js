import jwt from 'jsonwebtoken';

export const JWT_SECRET = 'videogames-jwt-secret-2024';
export const JWT_EXPIRES = '24h';

// Create a token for a user
export const createToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
};

// Verify a token and return the decoded user
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

// Middleware to protect resolvers
// Call this inside any resolver that requires login
export const requireAuth = (context) => {
  if (!context.user) {
    throw new Error('You must be logged in to do this');
  }
  return context.user;
};

// Middleware to protect admin-only resolvers
export const requireAdmin = (context) => {
  const user = requireAuth(context);
  if (user.role !== 'admin') {
    throw new Error('You must be an admin to do this');
  }
  return user;
};