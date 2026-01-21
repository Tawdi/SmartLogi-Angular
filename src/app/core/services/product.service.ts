import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { ProductModel, ProductRequestDTO } from '../models/delivery/product.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService extends BaseService<ProductModel, ProductRequestDTO> {
  protected endpoint = '/products';

  constructor(http: HttpClient) {
    super(http);
  }

  // Get products by category
  getByCategory(category: string): Observable<ProductModel[]> {
    return this.http.get<ApiResponse<ProductModel[]>>(`${this.getApiUrl()}/category/${category}`)
      .pipe(map(response => response.data || []));
  }

  // Get products with weight range filter
  getByWeightRange(minWeight: number, maxWeight: number): Observable<ProductModel[]> {
    return this.http.get<ApiResponse<ProductModel[]>>(
      `${this.getApiUrl()}/weight?min=${minWeight}&max=${maxWeight}`
    ).pipe(map(response => response.data || []));
  }

  // Get products with price range filter
  getByPriceRange(minPrice: number, maxPrice: number): Observable<ProductModel[]> {
    return this.http.get<ApiResponse<ProductModel[]>>(
      `${this.getApiUrl()}/price?min=${minPrice}&max=${maxPrice}`
    ).pipe(map(response => response.data || []));
  }

  // Get all categories
  getCategories(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/categories`)
      .pipe(map(response => response.data || []));
  }

  // Get product statistics
  getStatistics(): Observable<{
    totalProducts: number;
    averageWeight: number;
    averagePrice: number;
    categoriesCount: number;
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/statistics`)
      .pipe(map(response => response.data));
  }

  // Bulk create products
  bulkCreate(products: ProductRequestDTO[]): Observable<ProductModel[]> {
    return this.http.post<ApiResponse<ProductModel[]>>(`${this.getApiUrl()}/bulk`, products)
      .pipe(map(response => response.data || []));
  }

  // Bulk update products
  bulkUpdate(updates: { id: string; data: Partial<ProductRequestDTO> }[]): Observable<ProductModel[]> {
    return this.http.put<ApiResponse<ProductModel[]>>(`${this.getApiUrl()}/bulk`, updates)
      .pipe(map(response => response.data || []));
  }

  // Bulk delete products
  bulkDelete(ids: string[]): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.getApiUrl()}/bulk`, { body: ids })
      .pipe(map(() => void 0));
  }

  // Check if product name exists
  checkNameExists(name: string, excludeId?: string): Observable<boolean> {
    const url = excludeId
      ? `${this.getApiUrl()}/check-name?name=${name}&excludeId=${excludeId}`
      : `${this.getApiUrl()}/check-name?name=${name}`;

    return this.http.get<ApiResponse<boolean>>(url)
      .pipe(map(response => response.data || false));
  }
}
