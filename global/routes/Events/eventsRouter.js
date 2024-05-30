const express = require('express');
const eventsRouter = express.Router();
const { getAllEvents, getEventById, addEvent, updateEvent, updateStatus, deleteEvent, getEventByCatgory, getPastEvents, getUpCommingEvents } = require('../../controllers/Events/eventsController');

const verifyToken = require('../../../middlewares/guardAuth');
const { upload } = require('../../../utils/multer');


eventsRouter.get('/', getAllEvents);

eventsRouter.get('/event/:id', getEventById);

eventsRouter.get('/category/:categ', getEventByCatgory);

eventsRouter.get('/past-events/', getPastEvents);

eventsRouter.get('/upcoming-events/', getUpCommingEvents);

eventsRouter.post('/create/', verifyToken, upload.single('image'), addEvent);

eventsRouter.patch('/update/:id', upload.single('image'), updateEvent);

eventsRouter.patch('/update-status/:id', updateStatus);

eventsRouter.delete('/delete/:id', deleteEvent);

module.exports = eventsRouter;