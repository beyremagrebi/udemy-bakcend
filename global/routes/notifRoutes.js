const route = require('express').Router()
const { createNotification, getAllNotification, updateNotification, createMultipleNotifications, createNotificationWithClasse } = require('../controllers/notifController');
const verifyToken = require('../../middlewares/guardAuth');

route.post('/save-notif', createNotification);
route.post('/save-multiple-notif', createMultipleNotifications);
route.post('/save-notif-with-classe', createNotificationWithClasse);
route.get('/get-all-notif', verifyToken, getAllNotification);
route.patch("/update-notif/:notifId", verifyToken, updateNotification);
module.exports = route;
