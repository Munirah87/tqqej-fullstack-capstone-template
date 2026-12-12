require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pinoLogger = require('./logger');
const connectToDatabase = require('./models/db');
const giftRoutes = require('./routes/giftRoutes');
const searchRoutes = require('./routes/searchRoutes');

const app = express();
const port = process.env.PORT || 3060;

app.use(cors());
app.use(express.json());

const pinoHttp = require('pino-http');
app.use(pinoHttp({ logger: pinoLogger }));

app.use('/api/gifts', giftRoutes);
app.use('/api/search', searchRoutes);

app.get('/', (req, res) => res.send('Inside the server'));

app.use((err, req, res, next) => {
    pinoLogger.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});

if (require.main === module) {
    connectToDatabase()
        .then(() => {
            pinoLogger.info('Connected to DB');
            app.listen(port, () => pinoLogger.info(`Server running on port ${port}`));
        })
        .catch((error) => {
            pinoLogger.error(error, 'Failed to connect to DB');
            process.exit(1);
        });
}

module.exports = app;
