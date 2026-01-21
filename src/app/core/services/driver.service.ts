import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { DriverModel } from '../models/master/driver.model';
import { ApiResponse } from '../models/api-response.model';

export interface DriverRequestDTO {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  vehicule: string;
}

@Injectable({
  providedIn: 'root'
})
export class DriverService extends BaseService<DriverModel, DriverRequestDTO> {
  protected endpoint = '/drivers';

  constructor(http: HttpClient) {
    super(http);
  }

  // Get drivers by assigned zone
  getByZone(zoneId: string): Observable<DriverModel[]> {
    return this.http.get<ApiResponse<DriverModel[]>>(`${this.getApiUrl()}/zone/${zoneId}`)
      .pipe(map(response => response.data || []));
  }

  // Get available drivers (not assigned to any zone)
  getAvailable(): Observable<DriverModel[]> {
    return this.http.get<ApiResponse<DriverModel[]>>(`${this.getApiUrl()}/available`)
      .pipe(map(response => response.data || []));
  }

  // Get drivers with active deliveries
  getActiveDrivers(): Observable<DriverModel[]> {
    return this.http.get<ApiResponse<DriverModel[]>>(`${this.getApiUrl()}/active`)
      .pipe(map(response => response.data || []));
  }

  // Assign driver to zone
  assignToZone(driverId: string, zoneId: string): Observable<DriverModel> {
    return this.http.patch<ApiResponse<DriverModel>>(
      `${this.getApiUrl()}/${driverId}/assign-zone`,
      { zoneId }
    ).pipe(map(response => response.data));
  }

  // Unassign driver from zone
  unassignFromZone(driverId: string): Observable<DriverModel> {
    return this.http.patch<ApiResponse<DriverModel>>(
      `${this.getApiUrl()}/${driverId}/unassign-zone`,
      {}
    ).pipe(map(response => response.data));
  }

  // Get driver statistics
  getStatistics(): Observable<{
    totalDrivers: number;
    assignedDrivers: number;
    availableDrivers: number;
    activeDrivers: number;
    recentlyAdded: DriverModel[];
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/statistics`)
      .pipe(map(response => response.data));
  }

  // Get driver performance metrics
  getPerformanceMetrics(driverId: string, days: number = 30): Observable<{
    deliveries: number;
    averageDeliveryTime: number;
    successRate: number;
    rating: number;
  }> {
    return this.http.get<ApiResponse<any>>(
      `${this.getApiUrl()}/${driverId}/performance?days=${days}`
    ).pipe(map(response => response.data));
  }

  // Search drivers by name or email
  searchByNameOrEmail(query: string): Observable<DriverModel[]> {
    return this.http.get<ApiResponse<DriverModel[]>>(
      `${this.getApiUrl()}/search?q=${encodeURIComponent(query)}`
    ).pipe(map(response => response.data || []));
  }

  // Check if email exists
  checkEmailExists(email: string, excludeId?: string): Observable<boolean> {
    const url = excludeId
      ? `${this.getApiUrl()}/check-email?email=${email}&excludeId=${excludeId}`
      : `${this.getApiUrl()}/check-email?email=${email}`;

    return this.http.get<ApiResponse<boolean>>(url)
      .pipe(map(response => response.data || false));
  }

  // Check if phone number exists
  checkPhoneExists(phoneNumber: string, excludeId?: string): Observable<boolean> {
    const url = excludeId
      ? `${this.getApiUrl()}/check-phone?phone=${phoneNumber}&excludeId=${excludeId}`
      : `${this.getApiUrl()}/check-phone?phone=${phoneNumber}`;

    return this.http.get<ApiResponse<boolean>>(url)
      .pipe(map(response => response.data || false));
  }

  // Update driver contact info only
  updateContactInfo(id: string, contact: { email: string; phoneNumber: string }): Observable<DriverModel> {
    return this.http.patch<ApiResponse<DriverModel>>(`${this.getApiUrl()}/${id}/contact`, contact)
      .pipe(map(response => response.data));
  }

  // Get driver's current deliveries
  getCurrentDeliveries(driverId: string): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.getApiUrl()}/${driverId}/current-deliveries`)
      .pipe(map(response => response.data || []));
  }

  // Get driver's delivery history
  getDeliveryHistory(driverId: string, page: number = 0, size: number = 10): Observable<{
    content: any[];
    totalElements: number;
    totalPages: number;
  }> {
    return this.http.get<ApiResponse<any>>(
      `${this.getApiUrl()}/${driverId}/delivery-history?page=${page}&size=${size}`
    ).pipe(map(response => response.data));
  }

  // Update driver status (active/inactive)
  updateStatus(driverId: string, status: 'ACTIVE' | 'INACTIVE'): Observable<DriverModel> {
    return this.http.patch<ApiResponse<DriverModel>>(
      `${this.getApiUrl()}/${driverId}/status`,
      { status }
    ).pipe(map(response => response.data));
  }
}
