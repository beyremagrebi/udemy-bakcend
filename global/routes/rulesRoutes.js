const RouteManager = require("../../utils/RouteManager");
const rm = new RouteManager();

const { createRules } = require("../controllers/rules");


rm.post("/create-rules/:userId", createRules);

module.exports = rm;
