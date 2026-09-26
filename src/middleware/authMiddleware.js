const jwt = require('jsonwebtoken');
const config = require('../config/env');
const UserModel = require('../models/userModel');

/**
 * Authentication middleware that verifies JWT from Authorization header.
 * Expects header format: Authorization: Bearer <token>
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        errors: ['Authorization header with Bearer token is required']
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token || token.trim() === '') {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        errors: ['Authentication token is missing']
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Authentication failed',
          errors: ['Authentication token has expired. Please log in again']
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Authentication failed',
        errors: ['Invalid authentication token']
      });
    }

    // Verify that the user still exists in database
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed',
        errors: ['User associated with this token no longer exists']
      });
    }

    // Attach user payload to request object
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authenticate;
