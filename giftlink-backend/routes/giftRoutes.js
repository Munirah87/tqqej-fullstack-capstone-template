const express = require('express');
const fs = require('fs');
const path = require('path');
const { ObjectId } = require('mongodb');
const router = express.Router();
const connectToDatabase = require('../models/db');

const collectionName = 'inserted_items';
const seedFile = path.join(__dirname, '../util/import-mongo/gifts.json');

function getSeedGifts() {
    return JSON.parse(fs.readFileSync(seedFile, 'utf8')).docs;
}

router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const gifts = await db.collection(collectionName).find({}).toArray();
        return res.json(gifts);
    } catch (error) {
        // Keep the public catalogue available if the hosted database is not configured.
        try {
            return res.json(getSeedGifts());
        } catch (fallbackError) {
            return next(error);
        }
    }
});

router.get('/:id', async (req, res, next) => {
    const id = req.params.id;
    try {
        const db = await connectToDatabase();
        const collection = db.collection(collectionName);
        const gift = await collection.findOne({ id: id });

        if (!gift && ObjectId.isValid(id)) {
            const byObjectId = await collection.findOne({ _id: new ObjectId(id) });
            if (byObjectId) return res.json(byObjectId);
        }
        if (!gift) return res.status(404).send('Gift not found');
        return res.json(gift);
    } catch (error) {
        try {
            const gift = getSeedGifts().find(item => String(item.id) === String(id));
            if (!gift) return res.status(404).send('Gift not found');
            return res.json(gift);
        } catch (fallbackError) {
            return next(error);
        }
    }
});

router.post('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const result = await db.collection(collectionName).insertOne(req.body);
        const gift = await db.collection(collectionName).findOne({ _id: result.insertedId });
        res.status(201).json(gift);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
