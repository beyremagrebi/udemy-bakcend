const express = require("express");
const eventsRouter = express.Router();
const {
  getAllEvents,
  getEventById,
  addEvent,
  updateEvent,
  updateStatus,
  updateEvaluation,
  deleteEvent,
  getEventsByConnection,
} = require("../controllers/demande/demandeEventController");

const verifyToken = require("../../middlewares/guardAuth");
const { upload } = require("../../utils/multer");

eventsRouter.get("/get-all-events", getAllEvents);

eventsRouter.get("/get-events/:userId/:facilityId",verifyToken, getEventsByConnection);



eventsRouter.get("/get-event/:id", getEventById);
eventsRouter.post("/create-event", verifyToken, upload.single("image"), addEvent);

eventsRouter.put("/update-event/:id", upload.single("image"), updateEvent);

eventsRouter.delete("/delete-event/:id", deleteEvent);

eventsRouter.patch("/update-event-status/:id", updateStatus);

eventsRouter.patch("/update-event-evaluation/:id", updateEvaluation);

module.exports = eventsRouter;
