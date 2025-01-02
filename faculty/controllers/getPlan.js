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
          populate: [{ path: "sousPeriodes", populate: [{ path: "modules" }] }],
        })
        .populate({
          path: "tronc",
          populate: [{ path: "sousPeriodes", populate: [{ path: "modules" }] }],
        })
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }, { path: "subjects" }],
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
  
      // Group parcours by dynamic part of their name
      const parcoursByDynamicPart = {};
      parcours.forEach((p) => {
        const dynamicPart = p.name.substring(4); // Adjust according to actual name structure
        if (!parcoursByDynamicPart[dynamicPart]) {
          parcoursByDynamicPart[dynamicPart] = [];
        }
        parcoursByDynamicPart[dynamicPart].push(p._id );
      });
  
      // Construct response object
      const response = Object.entries(parcoursByDynamicPart).map(
        ([dynamicPart, parcoursList]) => ({
          name: dynamicPart,
          parcours: parcoursList, // List of { name, _id }
        })
      );
  
      res.status(200).json(response);
    } catch (error) {
      console.error("Error fetching plan details:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  
  
   // Constructeur 
       // Parcour ----------Domaine-specility -displome Mention 
       // Souus periode module matiére -                 

  
       async GetPlanByParcours(req, res) {
        const { parcoursIds } = req.body;  
        try {
          const response = {
            troncCommun: [],
            specialite: [],
          };
      
          for (const parcourId of parcoursIds) {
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
      
            if (!parcour) continue;
      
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
      
          generatePlanPDF(response, res);
        } catch (error) {
          console.error("Error generating plan by parcours IDs:", error);
          res.status(500).json({ message: "Internal Server Error" });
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
  