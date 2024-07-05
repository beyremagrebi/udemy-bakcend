const rm = new (require("../../utils/RouteManager"))()

const demandeDocumentController = require("../controllers/demande/demandeDocumentController")

rm.post("/create-demande", demandeDocumentController.createDemandeDoc)
rm.get("/get-demandes", demandeDocumentController.getDemandesDoc)
rm.get("/get-demande/:id", demandeDocumentController.getDemandeDoc)
rm.get(
  "/get-demandes-by-userId/:userId/:facilityId",
  demandeDocumentController.getDemandesDocByUserIdAdminOuEditor,
)
rm.get(
  "/get-demandes-student/:userId",
  demandeDocumentController.getDemandesDocByUserEtudiant,
)
rm.put("/update-demande/:id", demandeDocumentController.updateDemandeDoc)
rm.delete(
  "/delete-demande/:id",
  demandeDocumentController.deleteDemandeDoc,
)

module.exports = rm
