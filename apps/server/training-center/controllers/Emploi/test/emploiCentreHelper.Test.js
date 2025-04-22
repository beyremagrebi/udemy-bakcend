const EmploiCentreHelper = require("../emploiCentreHelper");

describe("EmploiCentreHelper", () => {
  let helper;

  beforeAll(() => {
    helper = new EmploiCentreHelper();
  });

  test("should calculate duration correctly", () => {
    const startTime = "08:00";
    const endTime = "10:30";
    const duration = helper.calculateDuration(startTime, endTime);
    expect(duration).toBe(150); // 2 hours and 30 minutes = 150 minutes
  });

  test("should throw an error for invalid startTime or endTime", () => {
    expect(() => helper.calculateDuration("invalid", "10:30")).toThrow(
      /Invalid time format\. Please use HH:mm format\./
    );
  });

  test("should validate a valid day", () => {
    expect(() => helper.validateDay("Monday")).not.toThrow();
  });

  test("should throw an error for an invalid day", () => {
    expect(() => helper.validateDay("Funday")).toThrow(/Invalid day:/);
  });

  test("should validate a valid color", () => {
    expect(() => helper.validateColor("success")).not.toThrow();
  });

  test("should throw an error for an invalid color", () => {
    expect(() => helper.validateColor("purple")).toThrow(/Invalid color: purple. Allowed values are: success, info, warning, danger/);
  });
});
