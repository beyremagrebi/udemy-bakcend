function transformTroncData(tronc) {
    return tronc.sousPeriodes.flatMap((periode) => 
      periode.modules.map((module) => 
        module.subjects.map((subject) => [
          module.name || '',
          subject.name || '',
          subject.coursHours || '',
          subject.tdHours || '',
          subject.tpHours || '',
          subject.totalHours || '',
          subject.credit || '',
          periode.ueCredit || '',
          subject.coefficient || '',
          '',  // UE column
          subject.hasCC ? 'X' : '',
          subject.isMixte ? 'X' : ''
        ])
      ).flat()
    );
  }
  
  function calculateTotals(data) {
    return {
      totalHours: data.reduce((sum, row) => sum + (parseInt(row[5]) || 0), 0),
      totalCredits: data.reduce((sum, row) => sum + (parseInt(row[6]) || 0), 0)
    };
  }
  
  module.exports = {
    transformTroncData,
    calculateTotals
  };