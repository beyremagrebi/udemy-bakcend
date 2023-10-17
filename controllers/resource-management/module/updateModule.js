const _Module = require("../../../models/_Module");
const Enterprise = require('../../../models/Enterprise')
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Speciality = require('../../../models/Speciality')
const Departement = require('../../../models/Departement');
const Classe = require("../../../models/Classe");
const { globalFunction } = require("../resourseHelp");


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
exports.updateModuleByIda = async (req, res, next) => {
    try {
        // Extract the module ID and updated module object from the request.
        const moduleId = req.params.moduleId;
        const moddule = await _Module.findById(moduleId);
        if(!moddule){
          return res.status(404).json({message:"Module not found"})
        }
       
        let classesToDelete = req.body.classesToDelete;
        let classesToAdd = req.body.classesToAdd;
        if(classesToDelete && classesToDelete.length > 0){
          for (let classeId of classesToDelete){
            const classe = await Classe.findById(classeId);
            if(classe){
              moddule.specialities.pull(classe.specialitie);
              await classe.save();
              moddule.specialities.pull(classe.specialitie);
              moddule.levelId.pull(classe.level);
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
              moddule.levelId.push(classe.level);
              const existingIds = moddule.departementId.map((mod) => mod._id);
                if (existingIds.includes(classe.departementId)) {
                  continue;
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
        console.log(req.body);
        const subjects = req.body.matiers;
        moddule.subjectId.push(...subjects);
        await moddule.save();
        if(subjects.length > 0){
          for(const subject of subjects){
            moddule.subjectId = [];
            await moddule.save();

            const subjectFind = await Subject.findById(subject);
              totalAddedCredit += subjectFind.credit;
              totalAddedCoefficient += subjectFind.coeff;
              subjectFind.module = moddule._id;
              await subjectFind.save();
              moddule.subjectId.push(...subjects)
              await moddule.save();
             
              
              for(const idSubject of moddule.subjectId){
                    console.log(subject.toString() !== idSubject.toString())
                    if(subject.toString() !== idSubject.toString()){
                      subjectFind && subjectFind.module === null;
                      subjectFind && await subjectFind.save();
                      moddule.subjectId.pull(subject);
                      await moddule.save();
                    }
                  }
                
              
              
          }
          

        }else{
          moddule.subjectId = [];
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
      if(req.body.name){
        const validateName = await globalFunction({moduleName:req.body.name});
        if(!validateName){
          return res.status(400).json({message:"this name already used"})
        }
      }
        await _Module.findByIdAndUpdate(moduleId, req.body);
      // Respond with a success message.
        res.status(200).json({ message: `module with id ${moduleId} updated successfully...`});

    } catch (error) {
      // Handle any errors that occur during the update process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};



exports.updateModuleById = async(req,res) =>{
  try {
    const moduleId = req.params.moduleId;
    const moddule = await _Module.findById(moduleId);
    if(!moddule){
      return res.status(404).json({message:"Module not found"})
    }

    const subjects = req.body.matiers || [];
    const levels = req.body.level || [];
    if(subjects.length > 0 || subjects.length === 0){
      if(moddule.subjectId.length > 0){
        const previousIDs = moddule.subjectId.map(sub=>sub._id);
        moddule.subjectId = [];
        moddule.credit = 0;
        // moddule.coefficient = "0";
        await moddule.save();
        const updatedSubjects = await Subject.findById(previousIDs);
        updatedSubjects.module = null;
       await updatedSubjects.save();
      }
      if(levels.length === 0){
        moddule.departementIds = [];
        moddule.levelId = [];
        moddule.specialities = [];
        await moddule.save();
      }else if(levels.length > 0){
        moddule.departementIds = [];
        moddule.levelId = [];
        moddule.specialities = [];
        await moddule.save();
        const levelExists = await Level.find({_id:{$in:levels}});
        const specialitiyIds = levelExists && levelExists.map(cls=>cls.specility);
        const departementIds = levelExists && levelExists.map(cls=>cls.departementId);
        const classesIds = levelExists && levelExists.map(cls=>cls.classes);
        moddule.specialities = [...specialitiyIds];
        moddule.departementIds = [...departementIds];
        moddule.levelId.push(...levels);
        // moddule.classes = [...classesIds];
        await moddule.save();
      }
      
      // const newIds = subjects.map(sub=>sub);
        const subjectss = await Subject.find({_id:{$in:subjects}});
        moddule.credit = subjectss ? subjectss.reduce((total,matier)=> total + matier.credit, 0) : 0;
        moddule.subjectId.push(...subjects);
        await moddule.save();
      
    }
    console.log(req.body);
    await _Module.findByIdAndUpdate(moduleId,req.body);
    res.status(200).json({ message: `module with id ${moduleId} updated successfully...`});
  } catch (error) {
    // Handle any errors that occur during the update process.
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}