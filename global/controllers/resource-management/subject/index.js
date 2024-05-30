const {addSubject,addSubjects} = require('./addSubject')
const {deleteSubjectById} = require('./deleteSubject')
const {getFacilitySubjects,getSubjectById,getUsersSubjects,getSubjectsWithPagination} = require('./getSubject')
const {addinstructorsToSubject,updateSubject,updateSubjectSemester} = require('./updateSubject')

module.exports = {
    addSubject,
    addSubjects,
    getSubjectsWithPagination,
    deleteSubjectById,
    getFacilitySubjects,
    getSubjectById,
    addinstructorsToSubject,
    updateSubject,
    getUsersSubjects,
    updateSubjectSemester
}
