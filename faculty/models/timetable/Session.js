const {Schema, model, Types} = require("mongoose");
const {dayEnum} = require("./dayEnum");
const Timetable = require("./Timetable");

const schema = new Schema({
    startTime: {type: String, required: true},
    endTime: {type: String, required: true},

    day: {type: String, enum: dayEnum},
    sessions: [{type: Types.ObjectId, ref: "Session"}],
    planingSettings: {type: Types.ObjectId, ref: 'PlaningSettings'},

    timetable: {type: Types.ObjectId, ref: "Timetable"},
    subject: {type: Types.ObjectId, ref: "Subject"},
    instructor: {type: Types.ObjectId, ref: "User"},
    class: {type: Types.ObjectId, ref: "ClasseFaculty"},
})

schema.post('insertMany', async function (docs, next) {
    try {
        const timetableIds = [...new Set(docs.map(doc => doc.timetable.toString()))];

        // Create an object to store sessions by timetable ID
        const sessionsByTimetable = {};

        // Loop through each unique timetable ID
        for (const timetableId of timetableIds) {
            // Initialize sessions array for each timetable ID
            sessionsByTimetable[timetableId] = [];
        }

        // Populate sessions for each timetable ID
        for (const doc of docs) {
            sessionsByTimetable[doc.timetable.toString()].push(doc._id);
        }

        // Use bulkWrite to update all timetables in one go
        const bulkOps = timetableIds.map(timetableId => ({
            updateOne: {
                filter: {_id: timetableId},
                update: {sessions: sessionsByTimetable[timetableId]}
            }
        }));

        await Timetable.bulkWrite(bulkOps);

        next();
    } catch (error) {
        next(error);
    }
});
const Session = model("Session", schema);

module.exports = Session;
