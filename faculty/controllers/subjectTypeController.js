const BaseController = require("../../utils/baseController");
const SubjectType = require("../models/SubjectType")

class SubjectTypeController extends BaseController {
    constructor() {
        super(SubjectType, "subject");
    }
}

module.exports = new SubjectTypeController();