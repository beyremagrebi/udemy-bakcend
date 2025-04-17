const { LyceeConfig } = require('../../../../global/models/ScholarityConfig');
const Salle = require('../../../models/PlanDetude/parametre/Salle');
const TypeSalle = require('../../../models/PlanDetude/parametre/TypeSalle');
const Bloc = require('../../../models/PlanDetude/parametre/Bloc');
const SubjectType = require('../../../models/PlanDetude/SubjectType');

const SalleService = new (require("../../../../services/lycee-college/salleService"))(Salle, LyceeConfig, TypeSalle, Bloc,SubjectType, "lycee");

exports.createSalle = async (req, res) => {
    await SalleService.createSalle(req, res);
}

exports.getOneSalle = async (req, res) => {
    await SalleService.getOneSalle(req, res);
}

exports.getAllSalle = async (req, res) => {
    await SalleService.getAllSalle(req, res);
}

exports.getAllSallePagination = async (req, res) => {
    await SalleService.getAllSallePagination(req, res);
}

exports.updateSalle = async (req, res) => {
    await SalleService.updateSalle(req, res);
}

exports.deleteSalle = async (req, res) => {
    await SalleService.deleteSalle(req, res);
}
exports.getSallesBySubjectTypee = async (req, res) => {
    await SalleService.getSallesBySubjectType(req, res);
}







