const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();
const connectToDatabase = require('../models/db');

const collectionName = 'inserted_items';

router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const gifts = await db.collection(collectionName).find({}).toArray();
        res.json(gifts);
    } catch (error) {
        next(error);
    }
});

router.get('/:id', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection(collectionName);
        const id = req.params.id;
        const gift = await collection.findOne({ id: id });

        if (!gift && ObjectId.isValid(id)) {
            const byObjectId = await collection.findOne({ _id: new ObjectId(id) });
            if (byObjectId) return res.json(byObjectId);
        }
        if (!gift) return res.status(404).send('Gift not found');
        res.json(gift);
    } catch (error) {
        next(error);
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
