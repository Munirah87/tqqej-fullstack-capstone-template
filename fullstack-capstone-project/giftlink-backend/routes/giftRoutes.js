const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');

const collectionName = 'inserted_items';

// GET /api/gifts - return all gifts
router.get('/', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const gifts = await db.collection(collectionName).find({}).toArray();
    res.status(200).json(gifts);
  } catch (error) {
    next(error);
  }
});

// GET /api/gifts/:id - return one gift by its id
router.get('/:id', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const id = req.params.id;
    const numericId = Number(id);
    const conditions = [{ id }];
    if (id.trim() !== '' && Number.isFinite(numericId)) {
      conditions.push({ id: numericId });
    }
    const gift = await db.collection(collectionName).findOne({ $or: conditions });
    if (!gift) {
      return res.status(404).json({ message: 'Gift not found' });
    }
    res.status(200).json(gift);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
