const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');
const Bloc = require('../../../models/PlanDetude/parametre/Bloc');
const Salle = require('../../../models/PlanDetude/parametre/Salle');
const SubjectType = require('../../../models/PlanDetude/SubjectType');
const BlocService = new (require("../../../../services/lycee-college/blocService"))(Bloc, CollegeConfig, Salle,SubjectType, "college");


exports.addBloc = async (req, res) => {
    await BlocService.createBloc(req, res);
}

exports.getOneBloc = async (req, res) => {
    await BlocService.getOneBloc(req, res);
}

exports.getAllBloc = async (req, res) => {
    await BlocService.getAllBloc(req, res);
}

exports.getAllBlocPagination = async (req, res) => {
    await BlocService.getAllBlocPagination(req, res);
}

exports.updateBloc = async (req, res) => {
    await BlocService.updateBloc(req, res);
}

exports.deleteBloc = async (req, res) => {
    await BlocService.deleteBloc(req, res);
}

exports.getSallesByBloc = async (req, res) => {
    await BlocService.getSallesByBloc(req, res);
}
exports.getBlocBySubjectType = async (req, res) => {
    await BlocService.getBlocBySubjectType(req, res);
}
exports.getInstructorBySubjectType = async (req, res) => {
    await BlocService.getInstructorBySubjectType(req, res);
}
