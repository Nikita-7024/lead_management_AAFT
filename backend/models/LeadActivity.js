const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ActivitySchema = new Schema({
  lead_id: { type: Schema.Types.ObjectId, ref: 'Lead' },
  activity_type: { type: String },
  description: { type: String },
  actor_id: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });
module.exports = mongoose.model('LeadActivity', ActivitySchema);
