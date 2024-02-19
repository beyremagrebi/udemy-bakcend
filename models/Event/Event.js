/**
 * Event Model Mongoose Schema
*/
const mongoose = require('mongoose');
const { Schema } = mongoose;

const eventSchema = new mongoose.Schema({
    name: {
        type: String, 
        required: true,
        maxlength: 30,
    },
    startingDate: {
        type: Date, 
        default: Date.toString(),
        required: true,
    },
    startingHour: {
        type: Date, 
        default: Date.now(),
    },
    description: String,
    attendanceMode: {
        type: String,
        enum: ['onsite', 'remote']
    }, // onsite / remote
    capacity: {
        type: Number,
        required: true
    },
    image: String,
    isForFree: Boolean,
    status: String,
    owner: { type: Schema.Types.ObjectId, ref: 'User' }
}, { versionKey: false });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
