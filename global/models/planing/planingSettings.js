const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const planingSettingsSchema = new Schema({
    name: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    morningStart: { type: String, required: true },
    morningEnd: { type: String, required: true },
    afternoonStart: { type: String, required: true },
    afternoonEnd: { type: String, required: true },
    pause: { type: Number, required: true },
    facility: { type: Schema.Types.ObjectId, ref: "Facility" }
    
});

module.exports = mongoose.model('PlaningSettings', planingSettingsSchema);
