const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const LeadSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  source: { type: String },
  status: { type: String, default: 'new' },
  assigned_to: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });
module.exports = mongoose.model('Lead', LeadSchema);
