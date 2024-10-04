const BaseController = require("../../../utils/baseController")
const Session = require("../../models/timetable/Session")
const { SuccessResponse, ErrorResponse } = require("../../../utils/response")
const TimetableHelper = require("../../helpers/TimetableHelper")

class SessionController extends BaseController {
  constructor() {
    super(
      Session,
      {
        populate: "instructor subject",
        hasImage: false,
      },
    )
  }

  getByTimetable = async (req, res) => {
    if (req.query.timetable == null) return res.status(400).json(new ErrorResponse("Timetable should be provided"))

    const query = Session.find({ timetable: req.query.timetable })

    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  getByInstructor = async (req, res) => {
    if (req.query.instructor == null) return res.status(400).json(new ErrorResponse("Instructor should be provided"))

    const query = Session.find({ instructor: req.query.instructor })

    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  createOrUpdate = async function async(req, res) {
    let id = req.body._id ?? req.params._id

    let session = id ?
      await Session.findById(id) :
      new Session(req.body)

    if (id) await session.set(req.body)

    if (!await TimetableHelper.checkSessionAvailability(res, session)) {
      return
    }

    await session.save()

    return res.json(new SuccessResponse(await session.populate("subject instructor")))
  }
}

module.exports = new SessionController()