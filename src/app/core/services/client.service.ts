import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { ClientModel } from '../models/master/client.model';
import { ApiResponse } from '../models/api-response.model';

export interface ClientRequestDTO {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  ville: string;
  rue: string;
  codePostal: string;
}

export interface RegisterClientRequestDTO {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  rue: string;
  ville: string;
  codePostal: string;
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClientService extends BaseService<ClientModel, ClientRequestDTO> {
  protected endpoint = '/clients';

  constructor(http: HttpClient) {
    super(http);
  }

  // Register a new client
  register(clientData: RegisterClientRequestDTO): Observable<ClientModel> {
    return this.http.post<ApiResponse<ClientModel>>(`${this.getApiUrl()}/register`, clientData)
      .pipe(map(response => response.data));
  }

  // Search clients with pagination
  searchPaginated(query: string = '', page: number = 0, size: number = 20, sort?: string[]): Observable<{
    content: ClientModel[],
    totalElements: number,
    totalPages: number,
    number: number,
    size: number,
    first: boolean,
    last: boolean,
    numberOfElements: number,
    empty: boolean
  }> {
    let httpParams = new HttpParams()
      .set('q', query)
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort && sort.length > 0) {
      sort.forEach(sortParam => {
        httpParams = httpParams.append('sort', sortParam);
      });
    }

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/search`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get clients by city
  getByCity(ville: string): Observable<ClientModel[]> {
    return this.http.get<ApiResponse<ClientModel[]>>(`${this.getApiUrl()}/city/${ville}`)
      .pipe(map(response => response.data || []));
  }

  // Get clients by postal code
  getByPostalCode(codePostal: string): Observable<ClientModel[]> {
    return this.http.get<ApiResponse<ClientModel[]>>(`${this.getApiUrl()}/postal/${codePostal}`)
      .pipe(map(response => response.data || []));
  }

  // Search clients by name or email
  searchByNameOrEmail(query: string): Observable<ClientModel[]> {
    return this.http.get<ApiResponse<ClientModel[]>>(
      `${this.getApiUrl()}/search?q=${encodeURIComponent(query)}`
    ).pipe(map(response => response.data || []));
  }

  // Get client statistics
  getStatistics(): Observable<{
    totalClients: number;
    activeCities: string[];
    postalCodes: string[];
    recentlyAdded: ClientModel[];
  }> {
    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/statistics`)
      .pipe(map(response => response.data));
  }

  // Get clients with recent activity
  getRecentlyActive(days: number = 30): Observable<ClientModel[]> {
    return this.http.get<ApiResponse<ClientModel[]>>(
      `${this.getApiUrl()}/recent?days=${days}`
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

  // Update client address only
  updateAddress(id: string, address: { ville: string; rue: string; codePostal: string }): Observable<ClientModel> {
    return this.http.patch<ApiResponse<ClientModel>>(`${this.getApiUrl()}/${id}/address`, address)
      .pipe(map(response => response.data));
  }

  // Update client contact info only
  updateContactInfo(id: string, contact: { email: string; phoneNumber: string }): Observable<ClientModel> {
    return this.http.patch<ApiResponse<ClientModel>>(`${this.getApiUrl()}/${id}/contact`, contact)
      .pipe(map(response => response.data));
  }

  // Get all cities where clients are located
  getCities(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/cities`)
      .pipe(map(response => response.data || []));
  }

  // Get all postal codes
  getPostalCodes(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.getApiUrl()}/postal-codes`)
      .pipe(map(response => response.data || []));
  }
}
