require("../../../../test/setup");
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
let planingToDelete;

describe('PlanningHelper', () => {
  describe('addPlanning', () => {
    it('should successfully add planning', async () => {
      const result = await planningHelper.addPlanning("41602393-3a9f-4eff-a259-3ed866b91c35",mockPlanningData);
      planingToDelete = result.data._id;
      expect(result.success).toBe(true);
    });
  });
  describe("getAllPlanings",() => {
    it('should successfully get all the planing data',async() => {
      const result = await planningHelper.getAllPlanings("659fab28b93802a63a6a7138");
      expect(Array.isArray(result)).toBe(true);
    });
  });
  describe("getOnePlaning",() => {
    it('should successfully get one planing data',async() => {
      const result = await planningHelper.getOnePlaning("659faba9b93802a63a6a7211");
      expect(result.success).toBe(true);
    });
  });
  describe("updatePlaning",() => {
    it('should successfully update planing data',async() => {
      const result = await planningHelper.updatePlaning("659faba9b93802a63a6a7211",mockPlanningData);
      expect(result.success).toBe(true);
    });
  });
  describe("deletePlaning",() => {
    it('should successfully delete planing data',async() => {
      const result = await planningHelper.deletePlaning(planingToDelete);
      expect(result.success).toBe(true);
    });
  })
});
