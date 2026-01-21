import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Page } from '../models/spring';
import {FilterConfig} from '../models/spring/filter.model';

@Injectable({
  providedIn: 'root'
})
export abstract class BaseService<T, C = T> {
  protected abstract endpoint: string;

  constructor(protected http: HttpClient) {}

  protected getApiUrl(): string {
    return `${environment.apiUrl}${this.endpoint}`;
  }

  // GET all items without pagination
  getAll(params?: any): Observable<T[]> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<ApiResponse<T[]>>(`${this.getApiUrl()}/no-pagination`, { params: httpParams })
      .pipe(map(response => response.data || []));
  }

  // GET item by ID
  getById(id: string): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.getApiUrl()}/${id}`)
      .pipe(map(response => response.data));
  }

  // POST create new item
  create(item: C): Observable<T> {
    return this.http.post<ApiResponse<T>>(this.getApiUrl(), item)
      .pipe(map(response => response.data));
  }

  // PUT update item
  update(id: string, item: Partial<C>): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.getApiUrl()}/${id}`, item)
      .pipe(map(response => response.data));
  }

  // DELETE item
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.getApiUrl()}/${id}`)
      .pipe(map(() => void 0));
  }

  // PATCH partial update
  patch(id: string, item: Partial<C>): Observable<T> {
    return this.http.patch<ApiResponse<T>>(`${this.getApiUrl()}/${id}`, item)
      .pipe(map(response => response.data));
  }

  // GET paginated results
  getPaginated(page: number = 0, size: number = 10, sort?: string[],  filters?: FilterConfig): Observable<Page<T>> {
    let httpParams = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort && sort.length > 0) {
      sort.forEach(sortParam => {
        httpParams = httpParams.append('sort', sortParam);
      });
    }

    if (filters) {
      httpParams = this.buildFilterParams(filters, httpParams);
    }

    return this.http.get<ApiResponse<Page<T>>>(this.getApiUrl(), { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Search items
  search(query: string, params?: any): Observable<T[]> {
    let httpParams = new HttpParams().set('q', query);

    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<ApiResponse<T[]>>(`${this.getApiUrl()}/search`, { params: httpParams })
      .pipe(map(response => response.data || []));
  }

  buildFilterParams(filters: FilterConfig, baseParams: HttpParams = new HttpParams()): HttpParams {
    let params = baseParams;

    // Global search
    if (filters.search) {
      params = params.set('search', filters.search);
    }

    // Specific filters
    if (filters.filters && filters.filters.length > 0) {
      filters.filters.forEach(filter => {
        const filterStr = `${filter.field}:${filter.op}:${filter.value}`;
        params = params.append('filter', filterStr);
      });
    }

    return params;
  }

}
