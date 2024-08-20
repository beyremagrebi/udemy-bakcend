const rm = new (require("../../utils/RouteManager"))()

const {createFormule,deleteFormule,getAllFormules,getOneFormule,updateFormule} = require("../controllers/formuleController");

rm.post("/create",createFormule);
rm.get("/all/:scholarityConfigId",getAllFormules);
rm.get("/one/:formuleId",getOneFormule)
rm.patch("/update/:id",updateFormule);
rm.delete("/delete/:id", deleteFormule);


module.exports = rm;
