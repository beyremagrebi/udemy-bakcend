// Table styling configuration
const tableConfig = {
    padding: {
      top: 5,
      bottom: 5,
      left: 10,
      right: 10
    },
    divider: {
      header: { disabled: false, width: 1, opacity: 1 },
      horizontal: { disabled: false, width: 0.5, opacity: 0.5 }
    },
    title: { disabled: true },
    subtitle: { disabled: true }
  };
  
  const defaultTableOptions = {
    width: 500,
    padding: 5,
    hideHeader: false,
    minRowHeight: 20,
    ...tableConfig
  };
  
  module.exports = {
    getTableOptions: (customOptions = {}) => ({
      ...defaultTableOptions,
      ...customOptions,
      prepareHeader: () => doc => doc.font('Helvetica-Bold').fontSize(10),
      prepareRow: () => doc => doc.font('Helvetica').fontSize(10)
    })
  };