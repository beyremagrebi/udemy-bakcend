const {Schema, model} = require("mongoose");
const DayEnum = require("./DayEnum");
const User = require("../../../global/models/User");

const schema = new Schema({
    availability: [
        {
            day: {type: String, enum: DayEnum},
            time: {
                start: {type: String, default: "08:00"},
                end: {type: String, default: "16:00"},
            },
        }
    ],
    instructor: {type: Schema.Types.ObjectId, ref: "Instructor", required: true},
})

schema.post("save", async (doc) => {
    const instructor = await User.findById(doc.instructor);
    if (!instructor) throw new Error("Instructor not found");
    if (instructor.instructorPlanning) {
        await InstructorPlanning.findByIdAndDelete(instructor.instructorPlanning);
    }
    instructor.instructorPlanning = doc._id;
    await instructor.save();
})

const InstructorPlanning = model("InstructorPlanning", schema, "instructorPlannings");

module.exports = InstructorPlanning;
