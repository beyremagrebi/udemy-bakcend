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
    isForFree: {
        type: Boolean,
        default: true
    },
    price: String,
    status: {
        type: Boolean,
        default: true,
    },
    startingDate: {
        type: String,
    },
    startingHour: {
        type: String,
    },
    endingDate: {
        type: String,
    },
    endindHour: {
        type: String
    },
    attendanceMode: {
        type: String,
        enum: ['Sur site', 'Virtuel']
    },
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
            'Personnalisé'
        ]
    },
    reuccurenceEndDate: Date,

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
    coOrganizers: [String],
    statut: {
        type: String,
        enum: ["A faire", "En cours", "Valide", "Non valide"],
        default: "A faire",
    },
    archived: { type: Boolean, default: false },
    organizer: { type: Schema.Types.ObjectId, ref: 'User' },
    attendees: [{ type: Schema.Types.ObjectId, ref: 'User' },
    ]
}, { versionKey: false });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
