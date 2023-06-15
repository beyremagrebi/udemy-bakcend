/**
 * whay the string name _Module (module with _ as a prefix ) ?
 * because the name Module causes some errors ( i guess it's a taken word for the express framwork )
 */

const mongoose = require('mongoose');



const moduleSchema  = new mongoose.Schema({
    name: { type: String },
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});


module.exports = mongoose.model("module", moduleSchema, "modules", { strict: false });
