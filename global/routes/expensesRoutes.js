const rm = new (require("../../utils/RouteManager"))()

const { verifyToken } = require("../../middlewares/verifyToken")
const {
  getAllExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
  UpdateStatut,
  getExpenseById,
} = require("../controllers/ChargeConfig/expenseController")

rm.get("/get-all-expenses/:FacilityId",verifyToken, getAllExpenses)
rm.post("/create-expenses",verifyToken, createExpense)
rm.put("/update-expense/:id",verifyToken, updateExpense)
rm.delete("/delete-expense/:id",verifyToken, deleteExpense)
rm.get("/get-expense/:id",verifyToken,getExpenseById)
rm.put("/update-statut/:id",verifyToken, UpdateStatut)

module.exports = rm