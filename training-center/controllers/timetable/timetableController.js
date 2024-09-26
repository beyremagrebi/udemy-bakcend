const BaseController = require("../../../utils/baseController")
const Timetable = require("../../models/timetable/Timetable")
const { SuccessResponse } = require("../../../utils/response")

class TimetableController extends BaseController {
  constructor() {
    super(
      Timetable,
      {
        populate: "class",
        hasImage: false,
      },
    )
  }

  getByClass = async (req, res) => {
    const query = this.Model.findById({ class: req.query.class })

    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }
}

module.exports = new TimetableController()