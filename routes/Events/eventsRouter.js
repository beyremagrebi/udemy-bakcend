const express = require('express');
const eventsRouter = express.Router();
const { getAllEvents, getEventById, addEvent, updateEvent, deleteEvent} = require('../../controllers/Events/eventsController');

const  verifyToken = require('../../middlewares/guardAuth');
const { upload } = require('../../utils/multer');


eventsRouter.get('/', getAllEvents);

eventsRouter.get('/:id', getEventById);

eventsRouter.post('/', verifyToken, upload.single('image'), addEvent);

eventsRouter.patch('/:id',upload.single('image'), updateEvent);

eventsRouter.delete('/:id', deleteEvent);

module.exports = eventsRouter;