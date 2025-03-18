class SuccessResponse {
  constructor(data, message = "Success") {
    this.data = data
    this.message = message
    this.status = true
  }
}

class ErrorResponse {
  constructor(message) {
    this.message = message
  }
}

module.exports = { SuccessResponse, ErrorResponse }