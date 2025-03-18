const mongoose = require("mongoose");

const reviouwSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    rate:{type:Number},
    mainPlaning:{type:mongoose.Schema.Types.ObjectId, ref:"MainPlannig"}
});

const Reviou = mongoose.model("Reviou", reviouwSchema);
module.exports = Reviou