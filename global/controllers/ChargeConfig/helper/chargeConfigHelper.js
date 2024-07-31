class ChargeConfigHelper {
  constructor(data, res) {
    this.data = data;
    this.res = res;
    this.validations = {
      chargeType: "Charge Type is required.",
      type: "Type is required.",
      title: "Title is required.",
      dates: "Dates are required.",
      amount: "The amount cannot be negative. Please enter a valid amount.",
    };
  }
    validate() {
    for (const [key, message] of Object.entries(this.validations)) {
      if (!this.data[key] || (key === 'amount' && this.data[key] < 0)) {
        return this.res.status(400).send({ message });
      }
    }
  }
}

module.exports = ChargeConfigHelper;

