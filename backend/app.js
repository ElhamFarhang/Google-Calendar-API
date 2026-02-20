const express = require('express');
const createError = require('http-errors');
const morgan = require('morgan');
const cors = require('cors'); // Importera CORS
require('dotenv').config();

const app = express();

// 1. CORS inställningar (Måste ligga högt upp!)
app.use(cors({
    origin: 'http://localhost:3000', 
    methods: ['GET', 'POST'],
    credentials: true
}));

// 2. Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 3. Routes
app.get('/', async (req, res, next) => {
  res.send({ message: 'Awesome it works 🐻' });
});

// Här kopplar vi din router
app.use('/api', require('./routes/api.route')); 

// 4. Felhantering (Måste ligga sist av alla routes)
app.use((req, res, next) => {
  next(createError.NotFound());
});

app.use((err, req, res, next) => {
  res.status(err.status || 500);
  res.send({
    status: err.status || 500,
    message: err.message,
  });
});

// 5. Starta servern på port 4000
const PORT = 4000; 
app.listen(PORT, () => console.log(`🚀 Server körs på http://localhost:${PORT}`));