const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');
const TypeSalle = require('../../../models/PlanDetude/parametre/TypeSalle');
const TypeSalleService = new (require("../../../../services/lycee-college/typeSalleService"))(TypeSalle, CollegeConfig, "college");

exports.createTypeSalle = async (req, res) => {
    await TypeSalleService.createTypeSalle(req, res);
}
exports.getOneTypeSalle = async (req, res) => {
    await TypeSalleService.getOneTypeSalle(req, res);
}

exports.getAllTypeSalle = async (req, res) => {
    await TypeSalleService.getAllTypeSalle(req, res);
}

exports.getAllTypeSallePagination = async (req, res) => {
    await TypeSalleService.getAllTypeSallePagination(req, res);
}

exports.updateTypeSalle = async (req, res) => {
    await TypeSalleService.updateTypeSalle(req, res);
}

exports.deleteTypeSalle = async (req, res) => {
    await TypeSalleService.deleteTypeSalle(req, res);
}