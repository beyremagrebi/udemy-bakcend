const Parcours = require("../models/Parcours.js");
const PDFDocument = require("pdfkit");

module.exports = {
  async GetPlan(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      let parcours = await Parcours.find({ scholarityConfigId })
        .populate({
          path: "speciality",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules", populate: { path: "subjects" } }],
            },
          ],
        })
        .populate({
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules", populate: { path: "subjects" } }],
            },
          ],
        })
        .populate({
          path: "niveau",
          populate: [
            {
              path: "filiere",
              populate: [
                { path: "departement", populate: [{ path: "domaine" }] },
                { path: "formation" },
              ],
            },
          ],
        });

      const response = {
        troncCommun: [],
        specialite: [],
      };

      parcours.forEach((p) => {
        if (p.tronc) {
          const troncSousPeriodes = p.tronc.sousPeriodes.map((sousPeriode) => ({
            name: sousPeriode.name,
            modules: sousPeriode.modules.map((module) => ({
              name: module.name,
              subjects: module.subjects.map((subject) => ({
                name: subject.name,
                coefficient: subject.coefficient,
                credit: subject.credit,
              })),
            })),
          }));

          response.troncCommun.push({
            parcoursName: p.name,
            sousPeriodes: troncSousPeriodes,
          });
        }

        if (p.speciality) {
          p.speciality.forEach((speciality) => {
            const specialitySousPeriodes = speciality.sousPeriodes.map((sousPeriode) => ({
              name: sousPeriode.name,
              modules: sousPeriode.modules.map((module) => ({
                name: module.name,
                subjects: module.subjects.map((subject) => ({
                  name: subject.name,
                  coefficient: subject.coefficient,
                  credit: subject.credit,
                })),
              })),
            }));

            response.specialite.push({
              specialityName: speciality.name,
              sousPeriodes: specialitySousPeriodes,
            });
          });
        }
      });

      await generatePlanPDF(response, res);
    } catch (error) {
      console.error("Error fetching plan details:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
};

async function generatePlanPDF(response, res) {
  const doc = new PDFDocument();

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=plan.pdf"); // Force download

  doc.pipe(res);

  doc.fontSize(18).text("Plan Details", { align: "center" }).moveDown();

  if (response.troncCommun.length > 0) {
    doc.fontSize(16).text("Tronc Commun:", { underline: true }).moveDown(0.5);

    response.troncCommun.forEach((tronc) => {
      doc.fontSize(14).text(`Parcours: ${tronc.parcoursName}`).moveDown(0.3);

      tronc.sousPeriodes.forEach((sousPeriode) => {
        doc.fontSize(12).text(`  Sous-Période: ${sousPeriode.name}`);

        sousPeriode.modules.forEach((module) => {
          doc.fontSize(11).text(`    Module: ${module.name}`);

          module.subjects.forEach((subject) => {
            doc
              .fontSize(10)
              .text(
                `      Subject: ${subject.name} | Coefficient: ${subject.coefficient} | Credit: ${subject.credit}`
              );
          });
        });

        doc.moveDown(0.5);
      });

      doc.moveDown(1);
    });
  }

  if (response.specialite.length > 0) {
    doc.fontSize(16).text("Specialité:", { underline: true }).moveDown(0.5);

    response.specialite.forEach((speciality) => {
      doc.fontSize(14).text(`Speciality: ${speciality.specialityName}`).moveDown(0.3);

      speciality.sousPeriodes.forEach((sousPeriode) => {
        doc.fontSize(12).text(`  Sous-Période: ${sousPeriode.name}`);

        sousPeriode.modules.forEach((module) => {
          doc.fontSize(11).text(`    Module: ${module.name}`);

          module.subjects.forEach((subject) => {
            doc
              .fontSize(10)
              .text(
                `      Subject: ${subject.name} | Coefficient: ${subject.coefficient} | Credit: ${subject.credit}`
              );
          });
        });

        doc.moveDown(0.5);
      });

      doc.moveDown(1);
    });
  }

  doc.end();
}
