const express = require('express');
const { signup, login, updateUser, deleteUser, getUserData } = require('../controllers/user.controller');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);

router.patch('/', auth, updateUser);
router.delete('/', auth, deleteUser);
router.get('/', auth, getUserData);

module.exports = router;