require('dotenv').config();
const { MongoClient } = require('mongodb');
const fs = require('fs');
const url = process.env.MONGO_URL;
const filename = `${__dirname}/gifts.json`;
const dbName = 'giftdb';
const collectionName = 'inserted_items';
const data = JSON.parse(fs.readFileSync(filename, 'utf8')).docs;

async function loadData() {
  const client = new MongoClient(url);
  try {
    await client.connect();
    console.log('Connected successfully to server');
    const collection = client.db(dbName).collection(collectionName);
    const existingCount = await collection.countDocuments();
    if (existingCount === 0) {
      const result = await collection.insertMany(data);
      console.log(`Inserted ${result.insertedCount} documents into inserted_items`);
    } else {
      console.log(`Collection inserted_items already contains ${existingCount} documents`);
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}
if (require.main === module) loadData();
module.exports = { loadData };
