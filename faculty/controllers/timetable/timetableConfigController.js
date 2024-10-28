const BaseController = require("../../../utils/baseController")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const TimetableHelper = require("../../helpers/TimetableHelper")

class TimetableConfigController extends BaseController {
  constructor() {
    super(
      TimetableConfig,
      {
        preSave: async function(body) {
          const existing = await TimetableConfig.find({ name: body.name, _id: { $ne: body._id } })
          if (existing.length !== 0 && (!body._id || existing[0]._id.toString() !== body._id.toString())) {
            return "Ce nom existe déjà"
          }

          return null
        },
        populate: "",
        hasImage: false,
      },
    )
  }

  timeRange = async (req, res) => {
    try {
      const today = new Date().getDay() - 1
      console.log
      const { id } = req.params

      const timetableConfig = await TimetableConfig.findOne({ facilityId: id });

      const timeslots = TimetableHelper.calculateDayTimeSlots(timetableConfig.workingDays[today], timetableConfig)

      return res.json(timeslots)
    } catch (error) {
      console.log(error)
      return res.status(400).json(error)
    }
  }
}

module.exports = new TimetableConfigController()