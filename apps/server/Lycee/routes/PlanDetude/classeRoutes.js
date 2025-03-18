const { addClasse } = require("typescript-logics")
const rm = new (require("../../../utils/RouteManager"))(false);

rm.post("/add-classe", addClasse);

module.exports = rm;