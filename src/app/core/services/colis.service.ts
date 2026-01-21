import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from './base.service';
import { ColisRequestDTO } from '../models/delivery/colis-request.dto';
import { ApiResponse } from '../models/api-response.model';

export interface ColisResponseDTO {
  id: string;
  createdAt: string;
  updatedAt: string;
  reference: string;
  poids: number;
  description: string;
  statut: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';
  priorite: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  expediteur: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    rue: string;
    ville: string;
    codePostal: string;
  };
  livreur?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    zoneAssigneeId: string;
    zoneAssigneeNom: string;
  };
  destinataire: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    rue: string;
    ville: string;
    codePostal: string;
  };
  products: Array<{
    id: string;
    nom: string;
    categorie: string;
    poids: number;
    prix: number;
  }>;
  zone: {
    id: string;
    name: string;
    codePostal: string;
  };
  adresseLivraison: {
    ville: string;
    rue: string;
    codePostal: string;
  };
}

export interface UpdateStatusRequest {
  statut: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';
  commentaire?: string;
  utilisateurId: string;
}

export interface AssignerLivreurRequestDTO {
  livreurId: string;
}

export interface ColisProductResponseDTO {
  productId: string;
  nom: string;
  categorie: string;
  poids: number;
  quantite: number;
  prixUnitaire: number;
  prixTotal: number;
}

export interface SyntheseDTOString {
  key: string;
  count: number;
  poidsTotal: number;
}

export interface SyntheseDTOColisStatus {
  key: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';
  count: number;
  poidsTotal: number;
}

export interface SyntheseDTOPriorite {
  key: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  count: number;
  poidsTotal: number;
}

export interface HistoriqueLivraisonResponseDTO {
  id: string;
  createdAt: string;
  updatedAt: string;
  colisId: string;
  colisReference: string;
  ancienStatut: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';
  nouveauStatut: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';
  dateChangement: string;
  utilisateurId: string;
  commentaire?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ColisService extends BaseService<ColisResponseDTO, ColisRequestDTO> {
  protected endpoint = '/colis';

  constructor(http: HttpClient) {
    super(http);
  }

  // Update colis status (for drivers)
  updateStatus(id: string, request: UpdateStatusRequest): Observable<ColisResponseDTO> {
    return this.http.put<ApiResponse<ColisResponseDTO>>(`${this.getApiUrl()}/${id}/status`, request)
      .pipe(map(response => response.data));
  }

  // Assign driver to colis (for managers)
  assignDriver(id: string, request: AssignerLivreurRequestDTO): Observable<ColisResponseDTO> {
    return this.http.put<ApiResponse<ColisResponseDTO>>(`${this.getApiUrl()}/${id}/assign`, request)
      .pipe(map(response => response.data));
  }

  // Get products for a colis
  getProducts(
    id: string,
    page: number = 0,
    size: number = 10,
    sort: string[] = ['product.nom,ASC']
  ): Observable<{
    content: ColisProductResponseDTO[],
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
      .set('page', page.toString())
      .set('size', size.toString());

    sort.forEach(sortParam => {
      httpParams = httpParams.append('sort', sortParam);
    });

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/${id}/products`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get history for a colis
  getHistory(
    id: string,
    page: number = 0,
    size: number = 10,
    sort: string[] = ['dateChangement,DESC']
  ): Observable<{
    content: HistoriqueLivraisonResponseDTO[],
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
      .set('page', page.toString())
      .set('size', size.toString());

    sort.forEach(sortParam => {
      httpParams = httpParams.append('sort', sortParam);
    });

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/${id}/history`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get parcels for a client (expediteur)
  getParcelsByClient(
    expediteurId: string,
    status?: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED',
    page: number = 0,
    size: number = 10,
    sort: string[] = ['createdAt,DESC']
  ): Observable<{
    content: ColisResponseDTO[],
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
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) {
      httpParams = httpParams.set('status', status);
    }

    sort.forEach(sortParam => {
      httpParams = httpParams.append('sort', sortParam);
    });

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/client/${expediteurId}`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get parcels for a driver (livreur)
  getParcelsByDriver(
    livreurId: string,
    status?: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED',
    page: number = 0,
    size: number = 10,
    sort: string[] = ['createdAt,DESC']
  ): Observable<{
    content: ColisResponseDTO[],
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
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) {
      httpParams = httpParams.set('status', status);
    }

    sort.forEach(sortParam => {
      httpParams = httpParams.append('sort', sortParam);
    });

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/driver/${livreurId}`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get parcels for a destinataire
  getParcelsByDestinataire(
    destinataireId: string,
    status?: 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED',
    page: number = 0,
    size: number = 10,
    sort: string[] = ['createdAt,DESC']
  ): Observable<{
    content: ColisResponseDTO[],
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
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) {
      httpParams = httpParams.set('status', status);
    }

    sort.forEach(sortParam => {
      httpParams = httpParams.append('sort', sortParam);
    });

    return this.http.get<ApiResponse<any>>(`${this.getApiUrl()}/destinataire/${destinataireId}`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  // Get synthesis by zone
  getSynthesesByZone(): Observable<SyntheseDTOString[]> {
    return this.http.get<ApiResponse<SyntheseDTOString[]>>(`${this.getApiUrl()}/synthese/zone`)
      .pipe(map(response => response.data || []));
  }

  // Get synthesis by status
  getSynthesesByStatut(): Observable<SyntheseDTOColisStatus[]> {
    return this.http.get<ApiResponse<SyntheseDTOColisStatus[]>>(`${this.getApiUrl()}/synthese/statut`)
      .pipe(map(response => response.data || []));
  }

  // Get synthesis by priority
  getSynthesesByPriorite(): Observable<SyntheseDTOPriorite[]> {
    return this.http.get<ApiResponse<SyntheseDTOPriorite[]>>(`${this.getApiUrl()}/synthese/priorite`)
      .pipe(map(response => response.data || []));
  }

  // Helper method to track colis by reference
  trackByReference(reference: string): Observable<ColisResponseDTO | null> {
    return this.search(reference).pipe(
      map(results => results.length > 0 ? results[0] : null)
    );
  }

  // Get dashboard statistics
  getDashboardStats(): Observable<{
    totalColis: number;
    colisByStatus: SyntheseDTOColisStatus[];
    colisByZone: SyntheseDTOString[];
    colisByPriorite: SyntheseDTOPriorite[];
    recentColis: ColisResponseDTO[];
  }> {
    // This would typically be a single endpoint, but we'll combine multiple calls
    return new Observable(observer => {
      Promise.all([
        this.getSynthesesByStatut().toPromise(),
        this.getSynthesesByZone().toPromise(),
        this.getSynthesesByPriorite().toPromise(),
        this.getPaginated(0, 5, ['createdAt,DESC']).toPromise()
      ]).then(([statuses, zones, priorities, recent]) => {
        const totalColis = statuses?.reduce((sum, status) => sum + status.count, 0) || 0;

        observer.next({
          totalColis,
          colisByStatus: statuses || [],
          colisByZone: zones || [],
          colisByPriorite: priorities || [],
          recentColis: recent?.content || []
        });
        observer.complete();
      }).catch(error => observer.error(error));
    });
  }
}
