export interface PaginationResponse<T> {
  content: T[];
  pageSize: number;
  pageNumber: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
  pageElements: number;
}

export interface ApiResponse<T> {
  message: string | undefined;
  data: T | undefined;
  status: "Created" | "Error" | "Success" | undefined;
  isCanceled: boolean | undefined
}

export interface ApiError<T = unknown> extends ApiResponse<T> {
  responseCode: number;
}

export interface LabelValue {
  value: string;
  label: string;
}
