const BaseController = require("./baseController");
const SubjectType = require("../models/SubjectType")

class SubjectTypeController extends BaseController {
    constructor() {
        super(SubjectType, "");
    }
}

module.exports = new SubjectTypeController();