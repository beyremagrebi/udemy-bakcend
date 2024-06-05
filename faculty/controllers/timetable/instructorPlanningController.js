const BaseController = require("../baseController");
const InstructorPlanning = require("../../models/timetable/InstructorPlanning")

class InstructorPlanningController extends BaseController {
    constructor() {
        super(InstructorPlanning, "");
    }
}

module.exports = new InstructorPlanningController();