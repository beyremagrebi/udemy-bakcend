const BaseController = require("../baseController");
const InstructorPlanning = require("../../models/timetable/Planning")
const {SingleResponse} = require("../../../utils/response");

class PlanningController extends BaseController {
    constructor() {
        super(InstructorPlanning, "");
    }

    create = this.baseController(async (req) => {
        const body = req.body;

        const existing = await InstructorPlanning.findOne({
            instructor: body.instructor
        });

        if (existing) {
            existing.workingTime = body.workingTime;

            return new SingleResponse(await existing.save());
        } else {
            return new SingleResponse(await new InstructorPlanning(body).save());
        }
    })

    getByUser = this.baseController(async (req) => {
        const query = InstructorPlanning.findOne({
            instructor: req.query.userId
        });

        if (this.populate !== "") query.populate(this.populate);

        return new SingleResponse(await query.exec());
    })
}

module.exports = new PlanningController();