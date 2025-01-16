const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const { createPayement, getPaymentsStudents, getPayementsInstructor, markPayementAsPaid, getDataForInstructor, deletePayment, getPayementsUtilisateur } = require("../controllers/payementSharedSubject")

rm.post("/create-payement/:sharedSubjectId", createPayement);
rm.get("/get-payements-students", paginationMiddleware, getPaymentsStudents);
rm.get("/get-payements-instructor", paginationMiddleware, getPayementsInstructor);
rm.get("/get-data-for-instructor", paginationMiddleware, getDataForInstructor);
rm.get("/get-payements-utilisateur/:scholarityConfigId", paginationMiddleware, getPayementsUtilisateur);
rm.patch("/mark-payement-as-paid/:payementId", markPayementAsPaid);
rm.delete("/delete-payment/:id", deletePayment);

module.exports = rm
