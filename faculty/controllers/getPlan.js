const PDFDocument = require("pdfkit-table");
const Parcours = require("../models/Parcours");
const { transformTroncData, transformSpecialityData, calculateTotals } = require("../../utils/PdfHelper/DataTransformers");
const { mainTableConfig, specialityTableConfig } = require("../../utils/PdfHelper/tableConfigs");
const { headerStyles, pageStyles } = require("../../utils/PdfHelper/DocumentsStyles");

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
      } ,
      async GetPlanEtudeByUser(req, res) {
        const { userId, scholarityConfigId } = req.params;
      
        try {
          // Find all Parcours associated with the user and scholarity configuration
          const parcoursList = await Parcours.find({
            scholarityConfigId,
            users: userId, // Filters Parcours where the user is associated
          })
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
      
          // Prepare the response
          const response = {
            troncCommun: [],
            specialite: [],
          };
      
          for (const parcour of parcoursList) {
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
      
          // Generate PDF or respond with JSON
          generatePlanPDF(response, res);
        } catch (error) {
          console.error("Error generating study plan by user ID:", error);
          res.status(500).json({ message: "Internal Server Error" });
        }
      }
      
    }
    async function GetPlanByUser(req, res) {
      const { userId, scholarityConfigId } = req.params;
    
      try {
        // Fetch parcours associated with the user and scholarityConfigId
        const userParcours = await Parcours.find({
          scholarityConfigId,
          users: userId, // Filters Parcours where the user is associated
        })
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
    
        // Prepare response structure
        const response = {
          troncCommun: [],
          specialite: [],
        };
    
        for (const parcour of userParcours) {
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
    
        // Generate PDF or send response
        generatePlanPDF(response, res);
      } catch (error) {
        console.error("Error generating plan by user and scholarityConfigId:", error);
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  
    async function generatePlanPDF(response, res) {
      const doc = new PDFDocument(pageStyles);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="plan.pdf"');
      doc.pipe(res);
    
      // Document Header
      doc.font(headerStyles.title.font)
         .fontSize(headerStyles.title.fontSize)
0         .text(`${response.Parcours.namew}`, { align: 'center' })
         .moveDown(0.5);
    
      // Semester Header
      doc.font(headerStyles.semester.font)
         .fontSize(headerStyles.semester.fontSize)
         .text('Semestre 4', { align: 'center' })
         .moveDown(1);
    
      // Generate tables for each section
      for (const tronc of response.troncCommun) {
        const tableData = {
          headers: mainTableConfig.headers,
          rows: transformTroncData(tronc)
        };
    
        await doc.table(tableData, mainTableConfig.options);
        
        // Add totals
        const { totalHours, totalCredits } = calculateTotals(tableData.rows);
        doc.fontSize(8)
           .text(`Total Volume horaire/Semestre: ${totalHours}`, { align: 'right' })
           .text(`Total Crédits: ${totalCredits}`, { align: 'right' })
           .moveDown(1);
      }
    
      doc.end();
    } 