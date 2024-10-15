const { createMeet, deleteMeet, getMeetById, getMeetByName, createMeetWithUsers, getUsersByUserRole } = require("../controllers/meetController")

const rm = new (require("../../utils/RouteManager"))()

rm.post("/create-meet", createMeet)
rm.post("/create-meet-with-users", createMeetWithUsers)
rm.get("/get-meet/:id", getMeetById)
rm.get("/get-users-by-role", getUsersByUserRole)
rm.post("/get-meet-by-name", getMeetByName)
rm.post("/delete-meet/:id", deleteMeet)

module.exports = rm
