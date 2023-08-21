const {addClasse,addClasses} = require('./addClasse')
const {deleteClasseById} = require('./deleteClasse')
const {getClassesByClassroomId,getClassesByDepartementId,getClassesBySearch,getClasseById,getClassesByLevel} = require('./getClasses')
const {addInstructorsToClasse,addSalleInClasse,addSubjectsToClasse,updateClasse} = require('./updateClasse')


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
    getClassesByLevel
}