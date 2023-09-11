const {addSubject,addSubjects} = require('./addSubject')
const {deleteSubjectById} = require('./deleteSubject')
const {getEnterpriseSubjects,getSubjectById,getUsersSubjects} = require('./getSubject')
const {addinstructorsToSubject,updateSubject} = require('./updateSubject')

module.exports = {
    addSubject,
    addSubjects,
    deleteSubjectById,
    getEnterpriseSubjects,
    getSubjectById,
    addinstructorsToSubject,
    updateSubject,
    getUsersSubjects
}