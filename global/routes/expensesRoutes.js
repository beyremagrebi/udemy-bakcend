

const rm = new (require("../../utils/RouteManager"))()

const { verifyToken } = require("../../middlewares/verifyToken");
const { getAllExpenses, createExpense, getExpenseById, deleteExpense, updateExpense, UpdateStatut } = require("../controllers/ChargeConfig/expenseController")


rm.get("/get-All-expenses/:FacilityId",verifyToken,getAllExpenses)
rm.post("/Create-expenses",verifyToken,createExpense)
rm.put("/update-expense/:id",verifyToken, updateExpense);
rm.delete("/delete-expense/:id",verifyToken, deleteExpense);
rm.get("/get-expense/:id",verifyToken, getExpenseById);
rm.put("/update-statut/:id",verifyToken,UpdateStatut);
module.exports = rm 