const route = require('express').Router()
const {createNotification, getAllNotification} = require('../controllers/notifController');
const verifyToken = require('../middlewares/guardAuth');

route.post('/save-notif',createNotification);
route.get('/get-all-notif',verifyToken,getAllNotification)
module.exports = route;
