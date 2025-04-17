const Subject = require("../../models/PlanDetude/Subject");
const SubjectType = require("../../models/PlanDetude/SubjectType");
const { LyceeConfig } = require("../../../global/models/ScholarityConfig");
const Teaching = require("../../models/PlanDetude/Teaching");
const SubjectService = new (require("../../../services/lycee-college/plansDetude/subjectService"))(Subject, SubjectType, LyceeConfig, "lycee", Teaching);

exports.createSubject = async (req, res) => await SubjectService.addSubject(req, res);
exports.getOneSubject = async (req, res) => await SubjectService.getOneSubject(req, res);
exports.getAllSubjects = async (req, res) => await SubjectService.getAllSubjects(req, res);
exports.getAllSubjectsPagination = async (req, res) => await SubjectService.getAllSubjectsPagination(req, res);
exports.updateSubject = async (req, res) => await SubjectService.updateSubject(req, res);
exports.deleteSubject = async (req, res) => await SubjectService.deleteSubject(req, res);
