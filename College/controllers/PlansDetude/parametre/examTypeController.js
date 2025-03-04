const ExamType = require("../../../models/PlanDetude/parametre/ExamType");
const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');

const ExamTypeService = new (require("../../../../services/lycee-college/examTypeService"))(ExamType, CollegeConfig, "college");

exports.createExamType = async (req, res) => {
    await ExamTypeService.createExamType(req, res);
}

exports.getOneExamType = async (req, res) => {
    await ExamTypeService.getOneExamType(req, res);
}

exports.getAllExamType = async (req, res) => {
    await ExamTypeService.getAllExamType(req, res);
}

exports.updateExamType = async (req, res) => {
    await ExamTypeService.updateExamType(req, res);
}

exports.deleteExamType = async (req, res) => {
    await ExamTypeService.deleteExamType(req, res);
}