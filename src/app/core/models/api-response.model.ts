export interface ApiResponse<T> {
  status: 'SUCCESS' | 'ERROR';
  message: string;
  data: T;
  timestamp: number;
  path?: string;
  errors?: any;
}
