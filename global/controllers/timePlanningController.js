const BaseController = require("../../utils/baseController")
const { SuccessResponse, ErrorResponse } = require("../../utils/response")

const TimePlanning = require("../models/TimePlanning")
const Facility = require("../models/Facility")

class TimePlanningController extends BaseController {
  constructor() {
    super(TimePlanning, "")
  }

  create = async (req, res) => {
    const { morning, afternoon, facilityId } = req.body

    const facility = await Facility.findById(facilityId)

    if (!facility) {
      return res.status(400).json(
        new ErrorResponse("Facility not found"),
      )
    }

    const existing = await TimePlanning.findOne({ facility: facilityId })

    if (existing) {
      existing.morning = morning
      existing.afternoon = afternoon

      return res.json(
        new SuccessResponse(
          await existing.save(),
          "TimePlanning updated",
        ),
      )
    } else {
      return res.json(
        new SuccessResponse(
          await new TimePlanning({ ...req.body, facility }).save(),
          "TimePlanning created",
        ),
      )
    }
  }

  getByFacility = async (req, res) => {
    const query = TimePlanning.findOne({
      facility: req.query.facilityId,
    })

    if (this.populate !== "") query.populate(this.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }
}

module.exports = new TimePlanningController()