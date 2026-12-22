
export interface ApiSuccessResponse<T> {  //Standard response for one record
  data: T;
}

export interface PaginationInfo {      //Pagination information
  limit: number;    
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiListResponse<T> {  //Standard response for multiple records
  data: T[];
  page: PaginationInfo;
}

export interface ApiErrorDetail {   //Individual validation/error detail
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details: ApiErrorDetail[];   //Standard error response
  };
}
