const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/mobile.controller")

rm.get("/latest-version", controller.getLatestVersion)

module.exports = rm
