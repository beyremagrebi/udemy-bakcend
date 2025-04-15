const rm = new (require("../../../utils/RouteManager"))()
const {getByTimetableLycee} = require("typescript-logics/lycee/controllers/timetable/session.controller.js")


rm.get("/get-by-timetable", getByTimetableLycee)


module.exports = rm
