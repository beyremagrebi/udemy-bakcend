require("../../../test/setup");
// Import your PlanningHelper and other dependencies here
const PlanningHelper = require('./planHelper');

const mockPlanningData = {
  startDate: "2024-01-05",
  endDate: "2024-01-10",
  days: ["Lundi", "Mardi", "Mercredi"],
  startTime: "09:00 AM",
  endTime: "05:00 PM"
};

const planningHelper = new PlanningHelper();

describe('PlanningHelper', () => {
  describe('addPlanning', () => {
    it('should successfully add planning', async () => {
      const result = await planningHelper.addPlanning("e8a22caf-50e7-4b42-ab7f-57e24cb7b4df",mockPlanningData);
      expect(result.success).toBe(true);
    });
  });
});
