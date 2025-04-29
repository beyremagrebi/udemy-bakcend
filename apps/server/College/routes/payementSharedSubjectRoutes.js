const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const {getPaymentsStudentsCollege, createPayementCollege, getPayementsInstructorCollege, getDataForInstructorCollege, getPayementsUtilisateurCollege, markPayementAsPaidCollege, deletePaymentCollege } = require("typescript-logics/college/controllers/bibliotheque/paymentsharedSubject.controller.js");

rm.post("/create-payement/:sharedSubjectId", createPayementCollege);
rm.get("/get-payements-students",  getPaymentsStudentsCollege);
rm.get("/get-payements-instructor",  getPayementsInstructorCollege);
rm.get("/get-data-for-instructor",  getDataForInstructorCollege);
rm.get("/get-payements-utilisateur/:scholarityConfigId", getPayementsUtilisateurCollege);
rm.patch("/mark-payement-as-paid/:payementId", markPayementAsPaidCollege);
rm.delete("/delete-payment/:id", deletePaymentCollege);

module.exports = rm;
