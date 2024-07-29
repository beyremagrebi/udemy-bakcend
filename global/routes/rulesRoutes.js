const RouteManager = require("../../utils/RouteManager");
const rm = new RouteManager();

const { createRules, getRulesById, updateRules } = require("../controllers/rules");


rm.post("/create-rules/:userId", createRules);
rm.get("/get-rule/:id", getRulesById);
rm.patch("/update-rule/:id", updateRules);

module.exports = rm;
