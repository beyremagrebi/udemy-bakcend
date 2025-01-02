const rm = new (require("../../utils/RouteManager"))()


const {getChatNotification,getChatNotificationByRoom} = require('../controllers/chatNotificationController')


rm.get("/get-chat-notifcations",getChatNotification)
rm.get("/get-chat-notifcations-by-room/:roomId",getChatNotificationByRoom)


module.exports = rm

