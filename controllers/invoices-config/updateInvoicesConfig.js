


const updateInvoicesConfig = (req, res, next) => {
  const id = req.params.invoicesConfigId;
  console.log('update invoices config ...', id);
  console.log(req.body);
};


module.exports = { updateInvoicesConfig };