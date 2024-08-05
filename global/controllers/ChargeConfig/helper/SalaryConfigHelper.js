class SalaryConfigHelper {
    constructor(data, res) {
      this.data = data;
      this.res = res;
      this.validations = {
        teacherType: "Teacher  Type is required.",
        type: "Type is required.",
        hireDate: "hire Date is required.",
        Salary: "The Salary cannot be negative. Please enter a valid Salary.",
        teacherName: "The amount cannot be negative. Please enter a valid amount.",
      };
    }
      validate() {
      for (const [key, message] of Object.entries(this.validations)) {
        if (!this.data[key] || (key === 'Salary' && this.data[key] < 0)) {
          return this.res.status(400).send({ message });
        }
      }
    }
  }
  
  module.exports = SalaryConfigHelper;
  