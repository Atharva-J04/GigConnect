
const express = require('express');
const router = express.Router();


const { registerUser, loginUser } =
require('../backend/controllers/userController');


// Register API
router.post('/register-user', registerUser);

// Login API
router.post('/login-user', loginUser);

module.exports = router;
