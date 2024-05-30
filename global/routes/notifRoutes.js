const route = require('express').Router()
const {createNotification, getAllNotification, updateNotification} = require('../controllers/notifController');
const verifyToken = require('../../middlewares/guardAuth');

route.post('/save-notif',createNotification);
route.get('/get-all-notif',verifyToken,getAllNotification);
route.patch("/update-notif/:notifId",verifyToken,updateNotification);
module.exports = route;
