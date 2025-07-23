const { addCategorie, updateCategorie, getAllCategorie, getOneCategorie, deleteCategorie } = require("../controller/categorie-controller")



const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-categorie", addCategorie)
rm.put("/update-categorie/:categorieId",updateCategorie )
rm.get("/get-all-categorie",getAllCategorie )
rm.get("/get-one-categoriee/:categorieId",getOneCategorie )
rm.delete("/delete-categorie/:categorieId", deleteCategorie)
module.exports = rm;