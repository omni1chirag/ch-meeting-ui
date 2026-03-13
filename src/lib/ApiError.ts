import { ApiError } from "@/types/common";

export class AppException<T = unknown> extends Error {
  responseCode: number;
  data?: T;
  status?: "Error";
  isCanceled?: boolean;

  constructor(responseCode: number, message?: string, data?: T, isCanceled?: boolean) {
    super(message);
    this.responseCode = responseCode;
    this.data = data;
    this.status = "Error";
    this.isCanceled = isCanceled;
  }

  toResponse(): ApiError<T> {
    return {
      responseCode: this.responseCode,
      message: this.message,
      data: this.data,
      status: this.status,
      isCanceled: this.isCanceled
    };
  }
}
