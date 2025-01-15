const EmploiExamController = require("../emploiExamController");
const EmploiExam = require("../../../models/emploiExam/EmploiExam");
const mongoose = require("mongoose");

jest.mock("../../../models/emploiExam/EmploiExam"); // Mock the Mongoose model

describe("EmploiExamController", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("should create an EmploiExam successfully", async () => {
    const mockData = {
      level: new mongoose.Types.ObjectId(),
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

    const result = await EmploiExamController.createEmploiExam(mockData);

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

    await expect(EmploiExamController.createEmploiExam(mockData)).rejects.toThrow(
      "Error creating EmploiExam"
    );
  });

  test("should retrieve an EmploiExam by ID", async () => {
    const mockId = new mongoose.Types.ObjectId();
    const mockResponse = { _id: mockId, day: "Monday" };

    EmploiExam.findById = jest.fn().mockResolvedValue(mockResponse);

    const result = await EmploiExamController.getEmploiExamById(mockId);

    expect(EmploiExam.findById).toHaveBeenCalledWith(mockId);
    expect(result).toMatchObject(mockResponse);
  });

  test("should throw an error if EmploiExam is not found", async () => {
    EmploiExam.findById = jest.fn().mockResolvedValue(null);

    await expect(
      EmploiExamController.getEmploiExamById(new mongoose.Types.ObjectId())
    ).rejects.toThrow("EmploiExam not found");
  });

  test("should delete an EmploiExam by ID", async () => {
    const mockId = new mongoose.Types.ObjectId();
    const mockResponse = { _id: mockId };

    EmploiExam.findByIdAndDelete = jest.fn().mockResolvedValue(mockResponse);

    const result = await EmploiExamController.deleteEmploiExam(mockId);

    expect(EmploiExam.findByIdAndDelete).toHaveBeenCalledWith(mockId);
    expect(result).toMatchObject(mockResponse);
  });

  test("should throw an error if deleteEmploiExam fails", async () => {
    EmploiExam.findByIdAndDelete = jest.fn().mockResolvedValue(null);

    await expect(
      EmploiExamController.deleteEmploiExam(new mongoose.Types.ObjectId())
    ).rejects.toThrow("EmploiExam not found for deletion");
  });
});
