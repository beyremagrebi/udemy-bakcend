const commonTableStyles = {
    width: 530,  // Slightly reduced width
    padding: 3,  // Reduced padding
    divider: {
      header: { disabled: false, width: 1, opacity: 1 },
      horizontal: { disabled: false, width: 0.5, opacity: 0.5 }
    },
    columnsSize: [], // Will be set per table
    headerColor: '#f0f0f0',
    headerOpacity: 0.8,
    rowsDefaultAlign: ['left'],
    cellsPadding: 3,
    marginTop: 5,
    marginBottom: 5
  };
  
  const mainTableConfig = {
    headers: [
      'UE',
      'Code',
      'Module',
      'Cours',
      'TD',
      'TP',
      'Total',
      'Crédit\nModule',
      'Crédit\nUE',
      'CC',
      'DS',
      'Ex'
    ],
    options: {
      ...commonTableStyles,
      columnsSize: [60, 40, 120, 35, 35, 35, 35, 40, 40, 25, 25, 25], // Sum should be less than width
      prepareHeader: () => ({
        font: 'Helvetica-Bold',
        fontSize: 8,
        align: 'center'
      }),
      prepareRow: () => ({
        font: 'Helvetica',
        fontSize: 8,
        align: 'left'
      })
    }
  };
  
  const specialityTableConfig = {
    headers: ['Période', 'Module', 'Matière', 'Coefficient', 'Crédit'],
    options: {
      ...commonTableStyles,
      columnsSize: [80, 120, 200, 65, 50],
      prepareHeader: () => ({
        font: 'Helvetica-Bold',
        fontSize: 8,
        align: 'center'
      }),
      prepareRow: () => ({
        font: 'Helvetica',
        fontSize: 8,
        align: 'left'
      })
    }
  };
  
  module.exports = {
    mainTableConfig,
    specialityTableConfig
  };