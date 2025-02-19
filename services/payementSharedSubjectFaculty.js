const PayementSharedSubject = require("../faculty/models/PayementSharedSubject");
const SharedSubject = require("../faculty/models/SharedSubject");

class PayementService {
  constructor(user, pagination) {
    this.user = user;
    this.page = pagination?.page;
    this.limit = pagination?.limit;
  }

  async createPayement(sharedSubjectId, payementData) {
    try {
      const sharedSubject = await SharedSubject.findById(sharedSubjectId);
      if (!sharedSubject) {
        return { status: 404, message: "Shared Subject not found" };
      }

      const existingPayement = await PayementSharedSubject.findOne({
        studentId: this.user._id,
        sharedSubjectId,
      });

      if (existingPayement) {
        return { status: 400, message: "You have already made a payment for this shared subject" };
      }

      const payement = await PayementSharedSubject.create({
        studentId: this.user._id,
        sharedSubjectId,
        payementType: payementData.payementType,
        rib: payementData.rib,
        files: payementData.files,
        scholarityConfigId: sharedSubject.scholarityConfigId,
      });

      return { status: 201, data: payement };
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async getStudentPayments() {
    if (this.user.role !== "student") {
      return { status: 400, message: "You are not allowed to make this action" };
    }

    try {
      const payments = await PayementSharedSubject.find({ studentId: this.user._id })
        .populate("sharedSubjectId")
        .skip((this.page - 1) * this.limit)
        .limit(this.limit);

      return {
        status: 200,
        data: payments,
        totalPages: Math.ceil(payments.length / this.limit),
        currentPage: this.page,
      };
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async getInstructorPayments() {
    if (this.user.role !== "instructor") {
      return { status: 400, message: "You are not allowed to make this action" };
    }

    try {
      const payments = await PayementSharedSubject.find().populate("sharedSubjectId studentId");

      const filteredPayments = payments.filter(
        (payement) => payement.sharedSubjectId?.instructor.equals(this.user._id)
      );

      return this.paginate(filteredPayments);
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async getPaymentsByScholarityConfig(scholarityConfigId) {
    try {
      const payments = await PayementSharedSubject.find({ scholarityConfigId })
        .populate("sharedSubjectId studentId");
      const startIndex = (this.page - 1) * this.limit;
      const paginatedPayments = payments.slice(startIndex, startIndex + this.limit);
      return {
        status: 200,
        data: paginatedPayments,
        totalPages: Math.ceil(payments.length / this.limit),
        currentPage: this.page,
      }
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async getDataForInstructor() {
    try {
      const sharedSubjects = await SharedSubject.find({ instructor: this.user._id });

      const data = await Promise.all(
        sharedSubjects.map(async (subject) => {
          const payments = await PayementSharedSubject.find({ sharedSubjectId: subject._id });
          return { ...subject.toObject(), payments };
        })
      );

      return this.paginate(data);
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async markPayementAsPaid(payementId) {
    try {
      const payement = await PayementSharedSubject.findById(payementId);
      if (!payement) {
        return { status: 404, message: "Payement not found" };
      }

      payement.status = "paid";
      await payement.save();

      const sharedSubject = await SharedSubject.findById(payement.sharedSubjectId);
      if (sharedSubject) {
        sharedSubject.studentsPais.push(payement.studentId);
        await sharedSubject.save();
      }

      return { status: 200, data: payement };
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  async deletePayment(payementId) {
    try {
      const payement = await PayementSharedSubject.findByIdAndDelete(payementId);
      if (!payement) {
        return { status: 404, message: "Payement not found" };
      }

      return { status: 200, message: "Payement deleted successfully" };
    } catch (error) {
      console.error(error);
      return { status: 500, message: "Internal Server Error" };
    }
  }

  paginate(data) {
    const startIndex = (this.page - 1) * this.limit;
    const paginatedData = data.slice(startIndex, startIndex + this.limit);

    return {
      status: 200,
      data: paginatedData,
      totalPages: Math.ceil(data.length / this.limit),
      currentPage: this.page,
    };
  }
}

module.exports = PayementService;
