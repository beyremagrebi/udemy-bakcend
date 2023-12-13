const {addClasse,addClasses} = require('./addClasse')
const {deleteClasseById} = require('./deleteClasse')
const {getClassesByClassroomId,getClassesByFacilityId,getClassesBySearch,getClasseById,getClassesByLevel,getClassesByPagination} = require('./getClasses')
const {addInstructorsToClasse,addSalleInClasse,addSubjectsToClasse,updateClasse,addDepartementToClasse,addLevelToClasse,addSpecialityToClasse,addStudentsToClasse,updateClasseSemester} = require('./updateClasse')


module.exports = {
    addClasse,
    addClasses,
    deleteClasseById,
    getClassesByPagination,
    getClassesByClassroomId,
    getClassesByFacilityId,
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
    addLevelToClasse,
    updateClasseSemester
}
