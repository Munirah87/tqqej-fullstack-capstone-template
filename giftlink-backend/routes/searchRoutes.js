const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');

router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('inserted_items');
        const query = {};

        if (req.query.name && req.query.name.trim()) {
            query.name = { $regex: req.query.name.trim(), $options: 'i' };
        }
        if (req.query.category) query.category = req.query.category;
        if (req.query.condition) query.condition = req.query.condition;
        if (req.query.age_years !== undefined && req.query.age_years !== '') {
            const age = Number.parseFloat(req.query.age_years);
            if (Number.isNaN(age) || age < 0) {
                return res.status(400).json({ error: 'age_years must be a non-negative number' });
            }
            query.age_years = { $lte: age };
        }

        const gifts = await collection.find(query).toArray();
        res.json(gifts);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
