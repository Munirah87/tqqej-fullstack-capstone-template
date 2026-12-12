const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const connectToDatabase = require('../models/db');

const collectionName = 'inserted_items';
const seedFile = path.join(__dirname, '../../giftlink-backend/util/import-mongo/gifts.json');

function getSeedGifts() {
    return JSON.parse(fs.readFileSync(seedFile, 'utf8')).docs;
}

function buildQuery(queryParams) {
    const query = {};
    if (queryParams.name && queryParams.name.trim()) {
        query.name = { $regex: queryParams.name.trim(), $options: 'i' };
    }
    if (queryParams.category) query.category = queryParams.category;
    if (queryParams.condition) query.condition = queryParams.condition;
    if (queryParams.age_years !== undefined && queryParams.age_years !== '') {
        const age = Number.parseFloat(queryParams.age_years);
        if (Number.isNaN(age) || age < 0) return { error: 'age_years must be a non-negative number' };
        query.age_years = { $lte: age };
    }
    return { query };
}

router.get('/', async (req, res, next) => {
    const built = buildQuery(req.query);
    if (built.error) return res.status(400).json({ error: built.error });
    try {
        const db = await connectToDatabase();
        const gifts = await db.collection(collectionName).find(built.query).toArray();
        return res.json(gifts);
    } catch (error) {
        try {
            const gifts = getSeedGifts().filter(gift => {
                const q = built.query;
                if (q.name && !q.name.$regex.test(gift.name || '')) return false;
                if (q.category && gift.category !== q.category) return false;
                if (q.condition && gift.condition !== q.condition) return false;
                if (q.age_years && !(Number(gift.age_years) <= q.age_years.$lte)) return false;
                return true;
            });
            return res.json(gifts);
        } catch (fallbackError) {
            return next(error);
        }
    }
});

module.exports = router;
