const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const User = require('../models/User');
const Activity = require('../models/LeadActivity');
const { validateEmail, normalizePhone, normalizeEmail, levenshtein } = require('../utils');

// allowed transitions
const allowed = {
  'new': ['contacted','lost'],
  'contacted': ['qualified','lost'],
  'qualified': ['converted','lost'],
  'converted': ['lost'],
  'lost': []
};

// 1. Create lead
router.post('/', async (req,res) => {
  try {
    const { name, email, phone, source, actor_id } = req.body;
    if(!name || !email || !phone || !source) return res.status(400).json({success:false, message:'All fields required'});
    if(!validateEmail(email)) return res.status(400).json({success:false, message:'Invalid email'});
    const ph = normalizePhone(phone);
    if(ph.length !== 10) return res.status(400).json({success:false, message:'Phone should be 10 digits'});

    // create lead
    const lead = new Lead({ name: name.trim(), email: email.trim(), phone: ph, source: source.trim(), status: 'new' });
    await lead.save();

    // find user with least assigned leads
    const agg = await Lead.aggregate([
      { $match: { assigned_to: { $ne: null } } },
      { $group: { _id: '$assigned_to', count: { $sum: 1 } } }
    ]);
    // get all users and compute counts
    const users = await User.find().lean();
    const counts = {};
    agg.forEach(a => counts[a._id.toString()] = a.count);
    // choose user with min count
    let assignUser = null;
    let min = Infinity;
    for(const u of users) {
      const c = counts[u._id.toString()] || 0;
      if(c < min) { min = c; assignUser = u._id; }
    }

    if(assignUser) {
      lead.assigned_to = assignUser;
      await lead.save();
    }

    // log activity
    const act = new Activity({ lead_id: lead._id, activity_type: 'created', description: 'Lead created' , actor_id: actor_id || null });
    await act.save();

    res.json({ success:true, lead });
  } catch(e) {
    console.error(e);
    res.status(500).json({success:false, message:e.message});
  }
});

// 2. List leads with pagination, filters, sort, include activity count
router.get('/', async (req,res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'));
    const pageSize = 10;
    const skip = (page-1)*pageSize;
    const filter = {};
    if(req.query.status) filter.status = req.query.status;
    if(req.query.source) filter.source = req.query.source;
    if(req.query.assigned_to) filter.assigned_to = req.query.assigned_to;

    // aggregate to include last_activity and activity_count
    const agg = [
      { $match: filter },
      { $lookup: { from: 'leadactivities', localField: '_id', foreignField: 'lead_id', as: 'activities' } },
      { $addFields: { activity_count: { $size: '$activities' }, last_activity: { $max: '$activities.createdAt' } } },
      { $project: { activities: 0 } },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: pageSize }
    ];

    const results = await Lead.aggregate(agg);
    res.json({ success:true, page, pageSize, leads: results });
  } catch(e) {
    console.error(e);
    res.status(500).json({success:false, message:e.message});
  }
});

// 3. Update status with allowed transitions
router.put('/:id/status', async (req,res) => {
  try {
    const id = req.params.id;
    const { status, actor_id } = req.body;
    if(!status) return res.status(400).json({success:false, message:'Status required'});
    const lead = await Lead.findById(id);
    if(!lead) return res.status(404).json({success:false, message:'Lead not found'});
    const cur = lead.status;
    if(cur === status) return res.json({success:true, message:'No change'});
    if(!(allowed[cur] && (allowed[cur].includes(status) || status === 'lost'))) {
      return res.status(400).json({success:false, message:'Invalid status transition'});
    }
    lead.status = status;
    await lead.save();
    const act = new Activity({ lead_id: lead._id, activity_type: 'status_changed', description: `Status changed from ${cur} to ${status}`, actor_id: actor_id || null });
    await act.save();
    res.json({ success:true });
  } catch(e) {
    console.error(e);
    res.status(500).json({success:false, message:e.message});
  }
});

// 4. Timeline grouped by date
router.get('/:id/timeline', async (req,res) => {
  try {
    const id = req.params.id;
    const acts = await Activity.find({ lead_id: id }).populate('actor_id','name').sort({ createdAt: -1 }).lean();
    const grouped = {};
    for(const a of acts) {
      const d = a.createdAt.toISOString().split('T')[0];
      if(!grouped[d]) grouped[d] = [];
      grouped[d].push({ id:a._id, activity_type: a.activity_type, description: a.description, actor_name: a.actor_id ? a.actor_id.name : null, createdAt: a.createdAt });
    }
    res.json({ success:true, timeline: grouped });
  } catch(e) {
    console.error(e);
    res.status(500).json({success:false, message:e.message});
  }
});

// Duplicate detection
router.post('/check-duplicate', async (req,res) => {
  try {
    const { name, email, phone } = req.body;
    if(!name && !email && !phone) return res.status(400).json({success:false, message:'Provide at least one field'});
    const normEmail = normalizeEmail(email || '');
    const normPhone = normalizePhone(phone || '');
    const normName = (name||'').trim().toLowerCase().replace(/\s+/g,' ');

    const leads = await Lead.find().lean();
    const matches = [];
    for(const r of leads) {
      let score = 0;
      if(normEmail && r.email) {
        if(normalizeEmail(r.email) === normEmail) score += 50;
      }
      if(normPhone && r.phone) {
        if(normalizePhone(r.phone) === normPhone) score += 40;
      }
      if(normName && r.name) {
        const rn = r.name.trim().toLowerCase().replace(/\s+/g,' ');
        const maxLen = Math.max(normName.length, rn.length) || 1;
        const lev = levenshtein(normName, rn);
        const nameScore = Math.max(0, 20 - Math.round((lev/maxLen)*20));
        score += nameScore;
      }
      if(score>0) matches.push({ lead: r, confidence: Math.min(100, score) });
    }
    matches.sort((a,b)=>b.confidence-a.confidence);
    res.json({ success:true, isDuplicate: matches.length>0 && matches[0].confidence>=50, matches });
  } catch(e) {
    console.error(e);
    res.status(500).json({success:false, message:e.message});
  }
});

module.exports = router;
