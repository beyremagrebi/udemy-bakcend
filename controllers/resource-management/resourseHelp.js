const Classe = require("../../models/Classe");
const Departement = require("../../models/Departement");
const Level = require("../../models/Level");
const Salle = require("../../models/Salle");
const _Module = require("../../models/_Module");
const Speciality = require("../../models/Speciality");
const Subject = require("../../models/Subject");


exports.globalFunction = async(classeName,departementName,levelName,salleName,moduleName,specialityName,subjectName) =>{
    if(classeName){
        const classe = await Classe.findOne({name:classeName});
        if(classe){
            return false;
        }
    }
    if(departementName){
        const departement = await Departement.findOne({name:departementName});
        if(departement){
            return false;        
        }
    }
    if(levelName){
        const level = await Level.findOne({name:levelName});
        if(level){
            return false;
        }
    }
    if(salleName){
        const salle = await Salle.findOne({name:salleName});
        if(salle){
            return false;
        }
    }
    if(moduleName){
        const module = await _Module.findOne({name:moduleName});
        if(module){
            return false;
        }
    }
    if(specialityName){
        const speciality = await Speciality.findOne({name:specialityName});
        if(speciality){
            return false;
        }
    }
    if(subjectName){
        const subject = await Subject.findOne({name:subjectName});
        if(subject){
            return false;
        }
    };
    return true;
};
// Function to generate a random code
exports.generateUniqueCode = function() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        code += characters.charAt(randomIndex);
    }
    return code;
};
