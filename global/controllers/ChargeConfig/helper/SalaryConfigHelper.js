class SalaryConfigHelper {
    constructor(data, res) {
      this.data = data;
      this.res = res;
      this.validations = {
        // type: "Type is required.",
        // name: "Name is required.",
        hireDate: "hire Date is required.",
        // salaryBrute: "The Salary cannot be negative. Please enter a valid Salary.",
      };

    }
      validate() {
      for (const [key, message] of Object.entries(this.validations)) {
        // if (!this.data[key] || (key === 'salaryBrute' && this.data[key] < 0)) {
        if (!this.data[key]) {
          return this.res.status(400).send({ message });
        }
      }
    }
  }

  module.exports = SalaryConfigHelper;
  