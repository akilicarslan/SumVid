class APIResponse {
  constructor(status, message, data = null, error = null) {
    this.status = status;
    this.message = message;
    if (data) this.data = data;
    if (error) this.error = error;
    this.timestamp = new Date().toISOString();
  }
}

module.exports = APIResponse;
