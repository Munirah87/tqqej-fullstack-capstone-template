const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');

const router = express.Router();
const usersCollection = async () => (await connectToDatabase()).collection('users');

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
    const users = await usersCollection();
    if (await users.findOne({ email })) return res.status(409).json({ error: 'Email already registered' });
    const hashedPassword = await bcrypt.hash(password, 10);
    await users.insertOne({ name, email, password: hashedPassword, createdAt: new Date() });
    res.status(201).json({ message: 'Registration successful' });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const users = await usersCollection();
    const user = await users.findOne({ email });
    if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ error: 'Invalid email or password' });
    const token = jwt.sign({ userId: user._id.toString(), email: user.email }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '2h' });
    res.json({ token, name: user.name, email: user.email });
  } catch (error) { next(error); }
});

router.get('/me', async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Authorization token required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'development-secret');
    const user = await (await usersCollection()).findOne({ email: payload.email }, { projection: { password: 0 } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) { res.status(401).json({ error: 'Invalid token' }); }
});

module.exports = router;
