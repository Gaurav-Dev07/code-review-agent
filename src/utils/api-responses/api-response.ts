export class ApiResponse {
  private readonly status: string;
  private readonly message: string;
  private readonly data: any;
  private readonly error: any;
  private readonly httpStatusCode: number;

  constructor(
    status: string,
    message: string,
    data: any = null,
    httpStatusCode: number = 200,
  ) {
    this.status = status;
    this.message = message;
    this.data = data;
    this.httpStatusCode = httpStatusCode;
  }
}
