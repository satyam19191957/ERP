import { Injectable } from '@nestjs/common';

import {
  ApiListResponse,
  ApiSuccessResponse,
  PaginationInfo,
} from './api-response.types';

@Injectable()
export class ApiResponseService {
  success<T>(data: T): ApiSuccessResponse<T> {
    return { data };
  }

  list<T>(
    data: T[],
    page: PaginationInfo,
  ): ApiListResponse<T> {
    return {
      data,
      page,
    };
  }
}
