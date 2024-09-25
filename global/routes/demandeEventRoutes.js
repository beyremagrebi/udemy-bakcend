const rm = new (require("../../utils/RouteManager"))()

const { upload } = require("../../middlewares/multer")
const paginationMiddleware = require("../../middlewares/paginationMiddleware")

const {
  getAllEvents,
  getEventById,
  addEvent,
  updateEvent,
  updateStatus,
  updateEvaluation,
  deleteEvent,
  getEventsByConnection,
  getStudentsNameByConnection,
  getEventsByConnectionPagination,
} = require("../controllers/demande/demandeEventController")


rm.get("/get-all-events", getAllEvents)

rm.get("/get-events/:userId/:facilityId", getEventsByConnection)
rm.get("/get-events-pagination/:userId/:facilityId",paginationMiddleware, getEventsByConnectionPagination)

rm.get("/get-names-students/:facilityId", getStudentsNameByConnection)


rm.get("/get-event/:id", getEventById)
rm.post("/create-event", upload.single("image"), addEvent)

rm.put("/update-event/:id", upload.single("image"), updateEvent)

rm.delete("/delete-event/:id", deleteEvent)

rm.patch("/update-event-status/:id", updateStatus)

rm.patch("/update-event-evaluation/:id", updateEvaluation)

module.exports = rm
