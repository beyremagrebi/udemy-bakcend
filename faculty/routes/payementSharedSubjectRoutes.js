const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const { createPayement, deletePayment, getDataForInstructor, getPayementsInstructor, getPayementsUtilisateur, getPaymentsStudents, markPayementAsPaid } = require("../controllers/payementSharedSubjectController")

rm.post("/create-payement/:sharedSubjectId", createPayement);
rm.get("/get-payements-students", paginationMiddleware, getPaymentsStudents);
rm.get("/get-payements-instructor", paginationMiddleware, getPayementsInstructor);
rm.get("/get-data-for-instructor", paginationMiddleware, getDataForInstructor);
rm.get("/get-payements-utilisateur/:scholarityConfigId", paginationMiddleware, getPayementsUtilisateur);
rm.patch("/mark-payement-as-paid/:payementId", markPayementAsPaid);
rm.delete("/delete-payment/:id", deletePayment);

module.exports = rm;
