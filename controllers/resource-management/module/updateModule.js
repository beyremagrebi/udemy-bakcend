const _Module = require("../../../models/_Module");
const Enterprise = require('../../../models/Enterprise')
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Speciality = require('../../../models/Speciality')
const Departement = require('../../../models/Departement');
const Classe = require("../../../models/Classe");


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
/**
 * Update a module by ID.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} req.params - The parameters of the request, including the module ID.
 * @param {string} req.params.moduleId - The ID of the module to update.
 * @param {Object} req.body - The updated module object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
exports.updateModuleById = async (req, res, next) => {
    try {
        // Extract the module ID and updated module object from the request.
        const moduleId = req.params.moduleId;
        const moddule = await _Module.findById(moduleId);
        if(!moddule){
          return res.status(404).json({message:"Module not found"})
        }
        // if(req.body.departement && req.body.departement !== moddule.departementId){
        //     const oldDepartement = await Departement.findById(moddule.departementId);
        //     oldDepartement.modules.pull(moduleId);
        //     await oldDepartement.save();
        //     const newDepartement = await Departement.findById(req.body.departement);
        //     newDepartement && newDepartement.modules.push(moduleId);
        //     await newDepartement.save();
        //     moddule.departementId = newDepartement && newDepartement._id
        //     await moddule.save();
        // }
        // if(req.body.level && req.body.level !== moddule.levelId){
        //     const oldLevel = await Level.findById(moddule.levelId);
        //     oldLevel.modules.pull(moduleId);
        //     await oldLevel.save();
        //     const newLevel = await Level.findById(req.body.level);
        //     newLevel && newLevel.modules.push(moduleId);
        //     await newLevel.save();
        //     moddule.levelId = newLevel && newLevel._id
        //     await moddule.save();
        // }
        // // Similar logic for updating specialities array.
        // if (req.body.specialities && Array.isArray(req.body.specialities) && req.body.specialities.length > 1) {
        //   const specialitiesToRemove = req.body.specialities[0];
        //   const specialitiesToAdd = req.body.specialities[1];

        //   for(const specialityId of specialitiesToRemove){
        //     moddule.specialities.pull(specialityId);
        //     const speciality = await Speciality.findById(specialityId);
        //     if(speciality){
        //       speciality.modules.pull(moddule._id);
        //       await speciality.save();
        //     }
        //   }

        //   for(const specialityiId of specialitiesToAdd){
        //     moddule.specialities.push(specialityiId);
        //     const speciality = await Speciality.findById(specialityiId);
        //     if(speciality){
        //       speciality.modules.push(moddule._id);
        //       await speciality.save();
        //     }
        //   }
        //   await moddule.save();
        // }

        let classesToDelete = req.body.classesToDelete;
        let classesToAdd = req.body.classesToAdd;
        if(classesToDelete && classesToDelete.length > 0){
          for (let classeId of classesToDelete){
            const classe = await Classe.findById(classeId);
            if(classe){
              moddule.specialities.pull(classe.specialitie);
              await classe.save();
              moddule.specialities.pull(classe.specialitie);
              moddule.levelId = null;
              moddule.departementId.pull(classe.departementId);
              await moddule.save();
            }
          }
        }
        if(classesToAdd && classesToAdd.length > 0){
          for(let classeId of classesToAdd){
            const classe = await Classe.findById(classeId);
            if(classe){
              moddule.specialities.push(classe.specialitie);
              moddule.levelId = classe.level;
              let existingIds = moddule.departementId.map((mod)=>mod._id);
              if(esse.departementId){
                continue;xistingIds === cla
              }
              moddule.departementId.push(classe.departementId);
              await moddule.save();
            }
          }
        }
        let totalRemovedCredit = 0;
        let totalRemovedCoefficient = 0;
        let totalAddedCredit = 0;
        let totalAddedCoefficient = 0;

        let matiersToDelete = req.body.matiersToDelete;
        let matiersToAdd = req.body.matiersToAdd;

        if(matiersToDelete && matiersToDelete.length > 0){
          for (let matierId of matiersToDelete){
            const matier = await Subject.findById(matierId);
            if(matier){
              const matier = await Subject.findById(matierId);;
              if(matier){
                moddule.subjectId.pull(matierId);
                totalRemovedCredit += matier.credit;
                totalRemovedCoefficient += matier.coeff;
                matier.module = null;
                await matier.save();
              }
            }
          }
        }
        if(matiersToAdd && matiersToAdd.length > 0){
          for(let matierId of matiersToAdd){
            const matier = await Subject.findById(matierId);;
            if(matier){
              totalAddedCredit += matier.credit;
              totalAddedCoefficient += matier.coeff;
              moddule.subjectId.push(matierId);
              matier.module = moddule._id;
              await matier.save();
            }
          }
        }
        moddule.credit += (totalAddedCredit - totalRemovedCredit);
        moddule.coefficient += (totalAddedCoefficient - totalRemovedCoefficient);
        await moddule.save();

      // if(req.body.matiers && Array.isArray(req.body.matiers) && req.body.matiers.length > 1){
      //   const matiersToRemove = req.body.matiers[0];
      //   const matiersToAdd = req.body.matiers[1];

        
      


      //   for(const matierId of matiersToRemove){
      //     moddule.subjectId.pull(matierId);
      //     const matier = await Subject.findById(matierId);;
      //     if(matier){
      //       totalRemovedCredit += matier.credit;
      //       totalRemovedCoefficient += matier.coeff;
      //       matier.module = null;
      //       await matier.save();
      //     }
      //   }
      //   for(const matierId of matiersToAdd){
      //     moddule.subjectId.push(matierId);
      //     const matier = await Subject.findById(matierId);;
      //     if(matier){
      //       totalAddedCredit += matier.credit;
      //       totalAddedCoefficient += matier.coeff;
      //       matier.module = moddule._id;
      //       await matier.save();
      //     }
      //   }
      //   moddule.credit += (totalAddedCredit - totalRemovedCredit);
      //   moddule.coefficient += (totalAddedCoefficient - totalRemovedCoefficient);
      //   await moddule.save();
      // }

      // Update the module in the database.
        await _Module.findByIdAndUpdate(moduleId, req.body);
      // Respond with a success message.
        res.status(200).json({ message: `module with id ${moduleId} updated successfully...`});

    } catch (error) {
      // Handle any errors that occur during the update process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};