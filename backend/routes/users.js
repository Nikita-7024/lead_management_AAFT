const express = require('express');
const router = express.Router();
const User = require('../models/User');

// List users
router.get('/', async (req,res) => {
  const users = await User.find().lean();
  res.json({success:true, users});
});

// seed endpoint (useful for initial setup)
router.post('/seed', async (req,res) => {
  const sample = ['Amit Kumar','Neha Sharma','Ravi Patel'];
  try {
    const created = [];
    for(const name of sample) {
      const existing = await User.findOne({name});
      if(!existing) {
        const u = new User({name, email: name.toLowerCase().replace(' ','')+'@example.com'});
        await u.save();
        created.push(u);
      } else created.push(existing);
    }
    res.json({success:true, created});
  } catch(e) {
    res.status(500).json({success:false, message:e.message});
  }
});

module.exports = router;
