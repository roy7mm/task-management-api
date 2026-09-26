const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const validate = require('../middleware/validateMiddleware');

// POST /api/auth/register - Register a new user
router.post('/register', registerValidator, validate, authController.register);

// POST /api/auth/login - Log in an existing user
router.post('/login', loginValidator, validate, authController.login);

module.exports = router;
