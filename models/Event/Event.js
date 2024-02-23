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
    description: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true,
        default: "not-imported-image.png"
    },
    isForFree: Boolean,
    status: {
        type: String,
        enum: ['ongoing', 'cancelled', 'reschceduled']
    },
    startingDate: {
        type: Date, 
        default: Date.toString(),
        required: true,
    },
    endingDate: {
        type: Date, 
        default: Date.now(),
    },
    attendanceMode: {
        type: String,
        enum: ['Sur site', 'Virtuel']
    }, // onsite / remote
    venue: {
        type: String,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    recurrencyFrequency: {
        type: String, 
        enum: [
            'Jamais',
            'Quotidien',
            'Hebdomadaire'
        ]
    },
    category: {
        type: String,
        enum: [
            'Tous les évènements',
            'Arts et culture',
            'Conférence',
            'En ligne',
            'Sportifs',
            'Sortie scolaire',
            'Club',
            'Réunion parental',
            'Autre'
        ]
    },
    organizer: { type: Schema.Types.ObjectId, ref: 'User' },                                                                                     
    attendees: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { versionKey: false });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
