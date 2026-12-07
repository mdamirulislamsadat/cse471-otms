// ============================================================
// OTMS server - Express + Sequelize (MySQL)
// ============================================================
require('dotenv').config();
const express = require('express');
const { sequelize, createDatabaseIfMissing } = require('./config/db');
require('./models');

const app = express();
const PORT = process.env.PORT || 1606;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'OTMS API is running' });
});

app.use('/api', require('./routes/userRoutes'));
app.use('/api', require('./routes/batchRoutes'));
app.use('/api', require('./routes/liveClassRoutes'));

// Unknown route
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

async function start() {
  try {
    await createDatabaseIfMissing();
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });   // creates or updates tables from the models
    app.listen(PORT, () => console.log(`Server running on http://127.0.0.1:${PORT}`));
  } catch (err) {
    console.error('Could not start the server:', err.message);
    console.error('Is MySQL running in XAMPP?');
    process.exit(1);
  }
}

start();
