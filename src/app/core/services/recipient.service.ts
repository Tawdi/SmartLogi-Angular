import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { RecipientModel } from '../models/master/recipient.model';
import { ApiResponse } from '../models/api-response.model';

export interface RecipientRequestDTO {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  ville: string;
  rue: string;
  codePostal: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecipientService extends BaseService<RecipientModel, RecipientRequestDTO> {
  protected endpoint = '/recipients';

  constructor(http: HttpClient) {
    super(http);
  }

  // Get recipients by city
  getByCity(ville: string): Observable<RecipientModel[]> {
    return this.http.get<ApiResponse<RecipientModel[]>>(`${this.getApiUrl()}/city/${ville}`)
      .pipe(map(response => response.data || []));
  }

  // Get recipients by postal code
  getByPostalCode(codePostal: string): Observable<RecipientModel[]> {
    return this.http.get<ApiResponse<RecipientModel[]>>(`${this.getApiUrl()}/postal/${codePostal}`)
      .pipe(map(response => response.data || []));
  }

  // Search recipients by name or email
  searchByNameOrEmail(query: string): Observable<RecipientModel[]> {
    return this.http.get<ApiResponse<RecipientModel[]>>(
      `${this.getApiUrl()}/search?q=${encodeURIComponent(query)}`
    ).pipe(map(response => response.data || []));
  }

  // Get recipient statistics
  getStatistics(): Observable<{
    totalRecipients: number;
    activeCities: string[];
    postalCodes: string[];
    recentlyAdded: RecipientModel[];
    mostUsed: RecipientModel[];
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/statistics`)
      .pipe(map(response => response.data));
  }

  // Get frequently used recipients
  getFrequentlyUsed(limit: number = 10): Observable<RecipientModel[]> {
    return this.http.get<ApiResponse<RecipientModel[]>>(
      `${this.getApiUrl()}/frequent?limit=${limit}`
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

  // Update recipient address only
  updateAddress(id: string, address: { ville: string; rue: string; codePostal: string }): Observable<RecipientModel> {
    return this.http.patch<ApiResponse<RecipientModel>>(`${this.getApiUrl()}/${id}/address`, address)
      .pipe(map(response => response.data));
  }

  // Update recipient contact info only
  updateContactInfo(id: string, contact: { email: string; phoneNumber: string }): Observable<RecipientModel> {
    return this.http.patch<ApiResponse<RecipientModel>>(`${this.getApiUrl()}/${id}/contact`, contact)
      .pipe(map(response => response.data));
  }

  // Get all cities where recipients are located
  getCities(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/cities`)
      .pipe(map(response => response.data || []));
  }

  // Get all postal codes
  getPostalCodes(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/postal-codes`)
      .pipe(map(response => response.data || []));
  }

  // Get recipients by delivery zone
  getByZone(zoneId: string): Observable<RecipientModel[]> {
    return this.http.get<ApiResponse<RecipientModel[]>>(`${this.getApiUrl()}/zone/${zoneId}`)
      .pipe(map(response => response.data || []));
  }

  // Get delivery history for a recipient
  getDeliveryHistory(id: string): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.getApiUrl()}/${id}/deliveries`)
      .pipe(map(response => response.data || []));
  }
}
