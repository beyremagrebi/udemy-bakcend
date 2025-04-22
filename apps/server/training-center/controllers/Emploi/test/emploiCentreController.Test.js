const EmploiCentreController = require("../emploiCentreController");
const EmploiExam = require("../../../models/emploiExam/EmploiExam");
const mongoose = require("mongoose");

jest.mock("../../../models/emploiExam/EmploiExam"); // Mock the Mongoose model

describe("EmploiCentreController", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("should create an EmploiExam successfully", async () => {
    const mockData = {
      startTime: "08:00",
      endTime: "10:00",
      day: "Monday",
      color: "success",
      instructor: new mongoose.Types.ObjectId(),
      subject: new mongoose.Types.ObjectId(),
      bloc: new mongoose.Types.ObjectId(),
      room: new mongoose.Types.ObjectId(),
    };

    const mockResponse = { ...mockData, _id: new mongoose.Types.ObjectId() };
    EmploiExam.prototype.save = jest.fn().mockResolvedValue(mockResponse);

    const result = await EmploiCentreController.createEmploiExam(mockData);

    expect(EmploiExam.prototype.save).toHaveBeenCalled();
    expect(result).toMatchObject(mockResponse);
  });

  test("should throw an error if createEmploiExam fails", async () => {
    const mockData = {
      startTime: "08:00",
      endTime: "10:00",
      day: "InvalidDay",
      color: "success",
    };

    await expect(EmploiCentreController.createEmploiExam(mockData)).rejects.toThrow(
      "Error creating EmploiExam"
    );
  });

  test("should retrieve an EmploiExam by ID", async () => {
    const mockId = new mongoose.Types.ObjectId();
    const mockResponse = { _id: mockId, day: "Monday" };

    EmploiExam.findById = jest.fn().mockResolvedValue(mockResponse);

    const result = await EmploiCentreController.getEmploiExamById(mockId);

    expect(EmploiExam.findById).toHaveBeenCalledWith(mockId);
    expect(result).toMatchObject(mockResponse);
  });

  test("should throw an error if EmploiExam is not found", async () => {
    EmploiExam.findById = jest.fn().mockResolvedValue(null);

    await expect(
      EmploiCentreController.getEmploiExamById(new mongoose.Types.ObjectId())
    ).rejects.toThrow("EmploiExam not found");
  });

  test("should delete an EmploiExam by ID", async () => {
    const mockId = new mongoose.Types.ObjectId();
    const mockResponse = { _id: mockId };

    EmploiExam.findByIdAndDelete = jest.fn().mockResolvedValue(mockResponse);

    const result = await EmploiCentreController.deleteEmploiExam(mockId);

    expect(EmploiExam.findByIdAndDelete).toHaveBeenCalledWith(mockId);
    expect(result).toMatchObject(mockResponse);
  });

  test("should throw an error if deleteEmploiExam fails", async () => {
    EmploiExam.findByIdAndDelete = jest.fn().mockResolvedValue(null);

    await expect(
      EmploiCentreController.deleteEmploiExam(new mongoose.Types.ObjectId())
    ).rejects.toThrow("EmploiExam not found for deletion");
  });
});
