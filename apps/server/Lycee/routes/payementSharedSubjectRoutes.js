const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const { createPayementLycee, getPaymentsStudents, getPayementsInstructorLycee, getDataForInstructorLycee, getPayementsUtilisateurLycee, markPayementAsPaidLycee, deletePaymentLycee } = require("typescript-logics/lycee/controllers/bibliotheque/paymentsharedSubject.controller.js");

rm.post("/create-payement/:sharedSubjectId", createPayementLycee);
rm.get("/get-payements-students", paginationMiddleware, getPaymentsStudents);
rm.get("/get-payements-instructor", paginationMiddleware, getPayementsInstructorLycee);
rm.get("/get-data-for-instructor", paginationMiddleware, getDataForInstructorLycee);
rm.get("/get-payements-utilisateur/:scholarityConfigId", paginationMiddleware, getPayementsUtilisateurLycee);
rm.patch("/mark-payement-as-paid/:payementId", markPayementAsPaidLycee);
rm.delete("/delete-payment/:id", deletePaymentLycee);

module.exports = rm;
