class SingleResponse {
    constructor(data) {
        this.data = data;
        this.message = "Success";
        this.status = true;
    }
}

class MessageResponse {
    constructor(message) {
        this.message = message;
    }
}

module.exports = {SingleResponse, MessageResponse}