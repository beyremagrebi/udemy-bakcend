const {addSubject,addSubjects} = require('./addSubject')
const {deleteSubjectById} = require('./deleteSubject')
const {getFacilitySubjects,getSubjectById,getUsersSubjects,getSubjectsWithPagination} = require('./getSubject')
const {addinstructorsToSubject,updateSubject} = require('./updateSubject')

module.exports = {
    addSubject,
    addSubjects,
    getSubjectsWithPagination,
    deleteSubjectById,
    getFacilitySubjects,
    getSubjectById,
    addinstructorsToSubject,
    updateSubject,
    getUsersSubjects
}