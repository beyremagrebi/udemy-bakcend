const BaseController = require("../baseController");
const InstructorPlanning = require("../../models/timetable/Planning")
const {SingleResponse} = require("../../../utils/response");

class PlanningController extends BaseController {
    constructor() {
        super(InstructorPlanning, "");
    }

    getByUser = this.baseController(async (req) => {
        const query = InstructorPlanning.findOne({
            instructor: req.userId
        });

        if (this.populate !== "") query.populate(this.populate);

        return new SingleResponse(await query.exec());
    })
}

module.exports = new PlanningController();