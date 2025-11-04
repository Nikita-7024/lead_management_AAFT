const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');
const leadsRoute = require('./routes/leads');
const usersRoute = require('./routes/users');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// MongoDB connection (local)
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lead_management_system';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('MongoDB connected'))
  .catch(e=> console.error('Mongo connect error', e));

app.use('/api/leads', leadsRoute);
app.use('/api/users', usersRoute);

app.get('/api/health', (req,res)=> res.json({ok:true}));

const port = process.env.PORT || 4000;
app.listen(port, ()=> console.log('Backend running on', port));
