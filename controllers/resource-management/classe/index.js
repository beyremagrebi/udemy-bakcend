const {addClasse,addClasses} = require('./addClasse')
const {deleteClasseById} = require('./deleteClasse')
const {getClassesByClassroomId,getClassesByDepartementId,getClassesBySearch,getClasseById,getClassesByLevel} = require('./getClasses')
const {addInstructorsToClasse,addSalleInClasse,addSubjectsToClasse,updateClasse,addDepartementToClasse,addLevelToClasse,addSpecialityToClasse,addStudentsToClasse} = require('./updateClasse')


module.exports = {
    addClasse,
    addClasses,
    deleteClasseById,
    getClassesByClassroomId,
    getClassesByDepartementId,
    getClassesBySearch,
    addInstructorsToClasse,
    addSalleInClasse,
    addSubjectsToClasse,
    updateClasse,
    getClasseById,
    getClassesByLevel,
    addDepartementToClasse,
    addSpecialityToClasse,
    addStudentsToClasse,
    addLevelToClasse
}