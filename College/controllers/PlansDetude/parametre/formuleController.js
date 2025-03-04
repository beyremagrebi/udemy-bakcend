const ExamType = require("../../../models/PlanDetude/parametre/ExamType");
const Formule = require("../../../models/PlanDetude/parametre/Formule");
const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');
const FormuleService = new (require("../../../../services/lycee-college/formuleService"))(Formule, CollegeConfig, ExamType, "college");

exports.createFormule = async (req, res) => {
    await FormuleService.createFormule(req, res);
}

exports.getAllFormules = async (req, res) => {
    await FormuleService.getAllFormules(req, res);
}

exports.getOneFormule = async (req, res) => {
    await FormuleService.getOneFormule(req, res);
}

exports.updateFormule = async (req, res) => {
    await FormuleService.updateFormule(req, res);
}

exports.deleteFormule = async (req, res) => {
    await FormuleService.deleteFormule(req, res);
}