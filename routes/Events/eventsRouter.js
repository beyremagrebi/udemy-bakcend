const express = require('express');
const eventsRouter = express.Router();
const { getAllEvents, getEventById, addEvent, updateEvent, deleteEvent} = require('../../controllers/Events/eventsController');
const verifyToken = require('../../middlewares/guardAuth');


eventsRouter.get('/', getAllEvents);

eventsRouter.get('/:id', getEventById);

eventsRouter.post('/', verifyToken, addEvent);

eventsRouter.put('/:id', updateEvent);

eventsRouter.delete('/:id', deleteEvent);

module.exports = eventsRouter;