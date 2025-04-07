export class SuccessResponse<T> {
    data: T;
    message: string;
    status: boolean;
  
    constructor(data: T, message: string = "Success") {
      this.data = data;
      this.message = message;
      this.status = true;
    }
  }
  
  export class ErrorResponse {
    message: string;
    status: boolean;
  
    constructor(message: string) {
      this.message = message;
      this.status = false;
    }
  }
  