const rm = new (require("../../utils/RouteManager"))()

const {
  createNotification,
  getAllNotification,
  updateNotification,
  createMultipleNotifications,
  createNotificationWithClasse,
} = require("../controllers/notifController")

rm.post("/save-notif", createNotification)
rm.post("/save-multiple-notif", createMultipleNotifications)
rm.post("/save-notif-with-classe", createNotificationWithClasse)
rm.get("/get-all-notif", getAllNotification)
rm.patch("/update-notif/:notifId", updateNotification)

module.exports = rm
