const BaseController = require("../../../utils/baseController")
const InstructorPlanning = require("../../../global/models/InstructorPlanning")
const { SuccessResponse, ErrorResponse } = require("../../../utils/response")
const User = require("../../../global/models/User")

class PlanningController extends BaseController {
  constructor() {
    super(InstructorPlanning, "")
  }

  create = async (req, res) => {
    const body = req.body

    const instructor = await User.findById(body.instructor)

    if (!instructor) {
      return res.status(400).json(
        new ErrorResponse("Instructor not found"),
      )
    }

    const existing = await InstructorPlanning.findOne({
      instructor: body.instructor,
    })

    if (existing) {
      existing.workingTime = body.workingTime
      existing.sessionsPerWeek = body.sessionsPerWeek

      return res.json(
        new SuccessResponse(
          await existing.save(),
          "Planning updated",
        ),
      )
    } else {
      return res.json(
        new SuccessResponse(
          await new InstructorPlanning(body).save(),
          "Planning created",
        ),
      )
    }
  }

  getByUser = async (req, res) => {
    const query = InstructorPlanning.findOne({
      instructor: req.query.userId,
    })

    if (this.populate !== "") query.populate(this.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }
}

module.exports = new PlanningController()