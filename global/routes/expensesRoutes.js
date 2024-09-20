const rm = new (require("../../utils/RouteManager"))()
const {
  getAllExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
  UpdateStatut,
  getExpenseById,
} = require("../controllers/ChargeConfig/expenseController")

rm.get("/get-all-expenses/:FacilityId", getAllExpenses)
rm.post("/create-expense", createExpense)
rm.put("/update-expense/:id", updateExpense)
rm.delete("/delete-expense/:id", deleteExpense)
rm.get("/get-expense/:id",getExpenseById)
rm.put("/update-expense-statut/:id", UpdateStatut)


module.exports = rm ;