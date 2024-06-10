const {Schema, model} = require("mongoose");
const DayEnum = require("./DayEnum");
const User = require("../../../global/models/User");

const schema = new Schema({
    workingTime: [
        {
            day: {type: String, enum: DayEnum},
            start: {type: String},
            end: {type: String},
            isOff: {type: Boolean, default: false},
        }
    ],
    instructor: {type: Schema.Types.ObjectId, ref: "Instructor", required: true},
})

schema.post("save", async (doc) => {
    const instructor = await User.findById(doc.instructor);
    if (!instructor) throw new Error("Instructor not found");
    if (instructor.instructorPlanning) {
        await Planning.findByIdAndDelete(instructor.instructorPlanning);
    }
    instructor.instructorPlanning = doc._id;
    await instructor.save();
})

const Planning = model("Planning", schema, "plannings");

module.exports = Planning;
