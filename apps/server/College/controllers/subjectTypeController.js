const BaseController = require("../../utils/baseController");
const SubjectType = require("../models/PlanDetude/SubjectType");

class SubjectTypeController extends BaseController {
    constructor() {
        super(SubjectType, { populate: "subject" });
    }
}

module.exports = new SubjectTypeController();