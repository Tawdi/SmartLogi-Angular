import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { ZoneModel } from '../models/master/zone.model';
import { ApiResponse } from '../models/api-response.model';

export interface ZoneRequestDTO {
  name: string;
  codePostal: string;
}

@Injectable({
  providedIn: 'root'
})
export class ZoneService extends BaseService<ZoneModel, ZoneRequestDTO> {
  protected endpoint = '/zones';

  constructor(http: HttpClient) {
    super(http);
  }

  // Get zone by postal code
  getByPostalCode(codePostal: string): Observable<ZoneModel | null> {
    return this.http.get<ApiResponse<ZoneModel>>(`${this.getApiUrl()}/postal/${codePostal}`)
      .pipe(map(response => response.data));
  }

  // Get zones by name pattern
  searchByName(namePattern: string): Observable<ZoneModel[]> {
    return this.http.get<ApiResponse<ZoneModel[]>>(
      `${this.getApiUrl()}/search?name=${encodeURIComponent(namePattern)}`
    ).pipe(map(response => response.data || []));
  }

  // Get all postal codes covered
  getAllPostalCodes(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/postal-codes`)
      .pipe(map(response => response.data || []));
  }

  // Get zones with assigned drivers
  getZonesWithDrivers(): Observable<ZoneModel[]> {
    return this.http.get<ApiResponse<ZoneModel[]>>(`${this.getApiUrl()}/with-drivers`)
      .pipe(map(response => response.data || []));
  }

  // Get zones without assigned drivers
  getZonesWithoutDrivers(): Observable<ZoneModel[]> {
    return this.http.get<ApiResponse<ZoneModel[]>>(`${this.getApiUrl()}/without-drivers`)
      .pipe(map(response => response.data || []));
  }

  // Get zone statistics
  getStatistics(): Observable<{
    totalZones: number;
    zonesWithDrivers: number;
    zonesWithoutDrivers: number;
    totalPostalCodes: number;
    averageDeliveries: number;
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/statistics`)
      .pipe(map(response => response.data));
  }

  // Get zone delivery statistics
  getZoneDeliveryStats(zoneId: string, days: number = 30): Observable<{
    totalDeliveries: number;
    completedDeliveries: number;
    pendingDeliveries: number;
    averageDeliveryTime: number;
    successRate: number;
  }> {
    return this.http.get<ApiResponse<any>>(
      `${this.getApiUrl()}/${zoneId}/delivery-stats?days=${days}`
    ).pipe(map(response => response.data));
  }

  // Get drivers assigned to zone
  getZoneDrivers(zoneId: string): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.getApiUrl()}/${zoneId}/drivers`)
      .pipe(map(response => response.data || []));
  }

  // Get active deliveries in zone
  getActiveDeliveries(zoneId: string): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.getApiUrl()}/${zoneId}/active-deliveries`)
      .pipe(map(response => response.data || []));
  }

  // Get delivery history for zone
  getDeliveryHistory(zoneId: string, page: number = 0, size: number = 10): Observable<{
    content: any[];
    totalElements: number;
    totalPages: number;
  }> {
    return this.http.get<ApiResponse<any>>(
      `${this.getApiUrl()}/${zoneId}/delivery-history?page=${page}&size=${size}`
    ).pipe(map(response => response.data));
  }

  // Check if zone name exists
  checkNameExists(name: string, excludeId?: string): Observable<boolean> {
    const url = excludeId
      ? `${this.getApiUrl()}/check-name?name=${encodeURIComponent(name)}&excludeId=${excludeId}`
      : `${this.getApiUrl()}/check-name?name=${encodeURIComponent(name)}`;

    return this.http.get<ApiResponse<boolean>>(url)
      .pipe(map(response => response.data || false));
  }

  // Check if postal code is already covered
  checkPostalCodeExists(codePostal: string, excludeId?: string): Observable<boolean> {
    const url = excludeId
      ? `${this.getApiUrl()}/check-postal?code=${codePostal}&excludeId=${excludeId}`
      : `${this.getApiUrl()}/check-postal?code=${codePostal}`;

    return this.http.get<ApiResponse<boolean>>(url)
      .pipe(map(response => response.data || false));
  }

  // Get zones by coverage area (multiple postal codes)
  getByPostalCodes(codes: string[]): Observable<ZoneModel[]> {
    return this.http.post<ApiResponse<ZoneModel[]>>(`${this.getApiUrl()}/by-postal-codes`, codes)
      .pipe(map(response => response.data || []));
  }

  // Bulk assign postal codes to zone
  assignPostalCodes(zoneId: string, postalCodes: string[]): Observable<ZoneModel> {
    return this.http.patch<ApiResponse<ZoneModel>>(
      `${this.getApiUrl()}/${zoneId}/assign-postal-codes`,
      { postalCodes }
    ).pipe(map(response => response.data));
  }

  // Remove postal codes from zone coverage
  removePostalCodes(zoneId: string, postalCodes: string[]): Observable<ZoneModel> {
    return this.http.patch<ApiResponse<ZoneModel>>(
      `${this.getApiUrl()}/${zoneId}/remove-postal-codes`,
      { postalCodes }
    ).pipe(map(response => response.data));
  }

  // Get zone coverage map data (for visualization)
  getZoneCoverageMap(): Observable<{
    zones: ZoneModel[];
    coverage: { [postalCode: string]: string }; // postal code -> zone id
    uncovered: string[]; // uncovered postal codes
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/coverage-map`)
      .pipe(map(response => response.data));
  }

  // Get recommended zones for a postal code
  getRecommendedZones(codePostal: string): Observable<ZoneModel[]> {
    return this.http.get<ApiResponse<ZoneModel[]>>(
      `${this.getApiUrl()}/recommendations/${codePostal}`
    ).pipe(map(response => response.data || []));
  }
}
