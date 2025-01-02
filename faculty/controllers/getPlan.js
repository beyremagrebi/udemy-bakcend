const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const fs = require('fs');
const Parcours = require('../models/Parcours');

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


      res.status(200).json(response);  
      }
       catch (error) {
      console.error("Error fetching plan details:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  
  async GetPlanByParcour(req, res) {
    const parcourId = req.params.parcourId;  // Extract parcourId from request parameters
    
    try {
      // Find the Parcours document by the ID and populate the required fields
      const parcour = await Parcours.findById(parcourId)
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
  
      // Process the populated data
      if (parcour) {
        if (parcour.tronc) {
          const troncSousPeriodes = parcour.tronc.sousPeriodes.map((sousPeriode) => ({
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
            parcoursName: parcour.name,
            sousPeriodes: troncSousPeriodes,
          });
        }
  
        if (parcour.speciality) {
          parcour.speciality.forEach((speciality) => {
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
      }
  
      // Generate the PDF
      generatePlanPDF(response, res);
  
    } catch (error) {
      console.error(error);
      res.status(500).send("Server Error");
    }
  }
}
  
  async function generatePlanPDF(response, res) {
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="plan.pdf"');
    doc.pipe(res);
  
    // Title of the document
    doc.fontSize(18).text("Plan d'Étude", { align: "center" }).moveDown(2);
    
    // Draw a big textured title in the middle
    doc.fontSize(30).fillColor('gray').text('Plan Etude', { align: 'center', underline: true }).moveDown(2);
  
    // Table for Tronc Commun
    if (response.troncCommun.length > 0) {
      doc.fontSize(16).text("Table 1: Tronc Commun", { underline: true }).moveDown(1);
  
      response.troncCommun.forEach((tronc) => {
        doc.fontSize(14).text(`Parcours: ${tronc.parcoursName}`).moveDown(0.5);
  
        tronc.sousPeriodes.forEach((sousPeriode) => {
          doc.fontSize(12).text(`  Sous-Période: ${sousPeriode.name}`).moveDown(0.5);
  
          sousPeriode.modules.forEach((module) => {
            doc.fontSize(11).text(`    Module: ${module.name}`).moveDown(0.3);
  
            module.subjects.forEach((subject) => {
              // Create a table-like structure with a bit of style
              doc.fontSize(10)
                .text(`Subject: ${subject.name}`, { continued: true })
                .text(` | Coefficient: ${subject.coefficient}`, { continued: true })
                .text(` | Credit: ${subject.credit}`);
            });
          });
  
          doc.moveDown(0.5);
        });
  
        doc.moveDown(1);
      });
    }
  
    // Table for Specialité
    if (response.specialite.length > 0) {
      doc.fontSize(16).text("Table 2: Spécialité", { underline: true }).moveDown(1);
  
      response.specialite.forEach((speciality) => {
        doc.fontSize(14).text(`Spécialité: ${speciality.specialityName}`).moveDown(0.5);
  
        speciality.sousPeriodes.forEach((sousPeriode) => {
          doc.fontSize(12).text(`  Sous-Période: ${sousPeriode.name}`).moveDown(0.5);
  
          sousPeriode.modules.forEach((module) => {
            doc.fontSize(11).text(`    Module: ${module.name}`).moveDown(0.3);
  
            module.subjects.forEach((subject) => {
              // Add subjects as table rows
              doc.fontSize(10)
                .text(`Subject: ${subject.name}`, { continued: true })
                .text(` | Coefficient: ${subject.coefficient}`, { continued: true })
                .text(` | Credit: ${subject.credit}`);
            });
          });
  
          doc.moveDown(0.5);
        });
  
        doc.moveDown(1);
      });
    }
  
    doc.end();
  }
  