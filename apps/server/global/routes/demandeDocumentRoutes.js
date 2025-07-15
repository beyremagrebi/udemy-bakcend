const rm = new (require("../../utils/RouteManager"))()

const { upload } = require("../../middlewares/multer")
const { uploadPreEnterprise } = require("../../middlewares/storage-limit")
const demandeDocumentController = require("../controllers/demande/demandeDocumentController")

rm.post("/create-demande",  uploadPreEnterprise,upload.array("fichiers"),demandeDocumentController.createDemandeDoc)
rm.get("/get-demandes", demandeDocumentController.getDemandesDoc)
rm.get("/get-demande/:id", demandeDocumentController.getDemandeDoc)
rm.get(
  "/get-demandes-by-userId/:facilityId",
  demandeDocumentController.getDemandesDocByUserIdAdminOuEditor,
)
rm.get(
  "/get-demandes-student/:userId",
  demandeDocumentController.getDemandesDocByUserEtudiant,
)
rm.put("/update-demande/:id",   uploadPreEnterprise, upload.array("fichiers"),demandeDocumentController.updateDemandeDoc)
rm.delete(
  "/delete-demande/:id",
  demandeDocumentController.deleteDemandeDoc,
)

module.exports = rm
