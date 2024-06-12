var express = require("express");
var router = express.Router();
const demandeDocumentController = require("../controllers/demande/demandeDocumentController");
const verifyToken = require("../../middlewares/guardAuth.js");

router.post(
  "/create-demande",
  verifyToken,
  demandeDocumentController.createDemandeDoc
);
router.get("/get-demandes", demandeDocumentController.getDemandesDoc);
router.get("/get-demande/:id", demandeDocumentController.getDemandeDoc);
router.get(
  "/get-demandes-by-userId/:userId/:facilityId",
  demandeDocumentController.getDemandesDocByUserIdAdminOuEditor
);
router.get(
  "/get-demandes-student/:userId",
  demandeDocumentController.getDemandesDocByUserEtudiant
);
router.put("/update-demande/:id", demandeDocumentController.updateDemandeDoc);
router.delete(
  "/delete-demande/:id",
  demandeDocumentController.deleteDemandeDoc
);
module.exports = router;
