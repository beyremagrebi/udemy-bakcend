const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const licenceSchema = new Schema({
  activePeriods: [
    {
      _id: false,
      startAt: { type: Number, max: Number.MAX_SAFE_INTEGER, min: 0 },
      endAt: { type: Number, max: Number.MAX_SAFE_INTEGER, min: 0 }
    }
  ],
  remainingDataSizeMb : { type: Number, max: Number.MAX_SAFE_INTEGER, default: 5120 }, // MB mega bytes and not mega bits ( default 5GB = 5120MB )
  
  totalStorage:{ type: Number, max: Number.MAX_SAFE_INTEGER, default: 5120 },
  remainingUser: { type: Number, default: 100 }, // number of user allowed
  support : { type: Boolean, default: false },
  history: [{ timestamp: Number, description: { type: String, maxLength: 10_000 }, action: { type: String, maxLength: 50 }}],
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("licence", licenceSchema, "licence", { strict: false });
