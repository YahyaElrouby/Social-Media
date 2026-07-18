const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes by verifying the JWT token sent in the Authorization header.
 * If valid, the authenticated user is attached to req.user.
 */
const protect = async (req, res, next) => {
  let token;

  // Extract the token from the Authorization header.
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Stop the request if no token is provided.
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    // Decode and verify the JWT using the app secret.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load the user from the database using the ID from the token.
    req.user = await User.findById(decoded.id).select('-password');

    // Ensure the user still exists.
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Prevent access for deactivated accounts.
    if (!req.user.isActive) {
      return res.status(401).json({ message: 'Account has been deactivated' });
    }

    // Continue to the next middleware or controller.
    next();
  } catch (error) {
    // Handle expired tokens separately for clearer feedback.
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired, please login again' });
    }

    // Handle any other invalid token issues.
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

/**
 * Restrict access to admin-only routes.
 */
const adminOnly = (req, res, next) => {
  // Allow the request only if the current user has an admin role.
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
};

/**
 * Optional authentication middleware.
 * It tries to authenticate the user if a token exists, but does not block the request.
 */
const optionalAuth = async (req, res, next) => {
  let token;

  // Attempt to read and verify a token when present.
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // If authentication fails, clear the user so the route can continue safely.
      req.user = null;
    }
  }

  next();
};

module.exports = { protect, adminOnly, optionalAuth };
