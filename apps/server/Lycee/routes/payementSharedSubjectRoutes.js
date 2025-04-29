const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const { createPayementLycee, getPaymentsStudents, getPayementsInstructorLycee, getDataForInstructorLycee, getPayementsUtilisateurLycee, markPayementAsPaidLycee, deletePaymentLycee } = require("typescript-logics/lycee/controllers/bibliotheque/paymentsharedSubject.controller.js");

rm.post("/create-payement/:sharedSubjectId", createPayementLycee);
rm.get("/get-payements-students",  getPaymentsStudents);
rm.get("/get-payements-instructor",  getPayementsInstructorLycee);
rm.get("/get-data-for-instructor",  getDataForInstructorLycee);
rm.get("/get-payements-utilisateur/:scholarityConfigId", getPayementsUtilisateurLycee);
rm.patch("/mark-payement-as-paid/:payementId", markPayementAsPaidLycee);
rm.delete("/delete-payment/:id", deletePaymentLycee);

module.exports = rm;
