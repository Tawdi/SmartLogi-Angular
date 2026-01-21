import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../../core/services/client.service';
import { ClientModel } from '../../../core/models/master/client.model';
import { Page } from '../../../core/services';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="clients-container">
      <div class="header">
        <h2>Gestion des Clients</h2>
        <button class="btn btn-primary" (click)="openCreateForm()">
          <i class="fas fa-plus"></i> Nouveau Client
        </button>
      </div>

      <!-- Filters -->
      <div class="filters" [hidden]="loading()">
        <input
          type="text"
          placeholder="Rechercher un client..."
          [(ngModel)]="searchTerm"
          (input)="onSearch()"
          class="search-input"
        >
        <input
          type="text"
          placeholder="Filtrer par ville..."
          [(ngModel)]="cityFilter"
          (input)="onSearch()"
          class="search-input"
        >
        <button class="btn btn-secondary" (click)="resetFilters()">
          <i class="fas fa-undo"></i> Réinitialiser
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading()" class="loading">
        <i class="fas fa-spinner fa-spin"></i> Chargement...
      </div>

      <!-- Error State -->
      <div *ngIf="errorMessage()" class="alert alert-danger">
        {{ errorMessage() }}
      </div>

      <!-- Success State -->
      <div *ngIf="successMessage()" class="alert alert-success">
        {{ successMessage() }}
      </div>

      <!-- Clients Table -->
      <div class="table-container" [hidden]="loading()">
        <table class="table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Ville</th>
              <th>Code Postal</th>
              <th>Créé le</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let client of clients()" class="client-row">
              <td>{{ client.lastName }}</td>
              <td>{{ client.firstName }}</td>
              <td>{{ client.email }}</td>
              <td>{{ client.phoneNumber }}</td>
              <td>{{ client.ville }}</td>
              <td>{{ client.codePostal }}</td>
              <td>{{ client.createdAt | date:'dd/MM/yyyy' }}</td>
              <td class="actions">
                <button class="btn btn-sm btn-info" (click)="viewClient(client)">
                  <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning" (click)="editClient(client)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" (click)="deleteClient(client.id)">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty State -->
        <div *ngIf="clients().length === 0" class="empty-state">
          <i class="fas fa-users fa-3x"></i>
          <p>Aucun client trouvé</p>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages() > 1">
          <button
            class="btn btn-sm"
            [disabled]="currentPage() === 0"
            (click)="goToPage(currentPage() - 1)"
          >
            Précédent
          </button>

          <span class="page-info">
            Page {{ currentPage() + 1 }} sur {{ totalPages() }}
            ({{ totalElements() }} total)
          </span>

          <button
            class="btn btn-sm"
            [disabled]="currentPage() === totalPages() - 1"
            (click)="goToPage(currentPage() + 1)"
          >
            Suivant
          </button>
        </div>
      </div>

      <!-- Client Form Modal -->
      <div *ngIf="showForm()" class="modal-overlay" (click)="closeForm()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditMode() ? 'Modifier le Client' : 'Nouveau Client' }}</h3>
            <button class="close-btn" (click)="closeForm()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form (ngSubmit)="saveClient()" #clientForm="ngForm" class="client-form">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">Prénom *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  [(ngModel)]="formData.firstName"
                  required
                  maxlength="50"
                  class="form-control"
                  [class.is-invalid]="firstNameField.invalid && firstNameField.touched"
                  #firstNameField="ngModel"
                >
                <div *ngIf="firstNameField.invalid && firstNameField.touched" class="invalid-feedback">
                  <div *ngIf="firstNameField.errors?.['required']">Le prénom est obligatoire</div>
                </div>
              </div>

              <div class="form-group">
                <label for="lastName">Nom *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  [(ngModel)]="formData.lastName"
                  required
                  maxlength="50"
                  class="form-control"
                  [class.is-invalid]="lastNameField.invalid && lastNameField.touched"
                  #lastNameField="ngModel"
                >
                <div *ngIf="lastNameField.invalid && lastNameField.touched" class="invalid-feedback">
                  <div *ngIf="lastNameField.errors?.['required']">Le nom est obligatoire</div>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                [(ngModel)]="formData.email"
                required
                email
                class="form-control"
                [class.is-invalid]="emailField.invalid && emailField.touched"
                #emailField="ngModel"
              >
              <div *ngIf="emailField.invalid && emailField.touched" class="invalid-feedback">
                <div *ngIf="emailField.errors?.['required']">L'email est obligatoire</div>
                <div *ngIf="emailField.errors?.['email']">Format email invalide</div>
              </div>
            </div>

            <div class="form-group">
              <label for="phoneNumber">Téléphone *</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                [(ngModel)]="formData.phoneNumber"
                required
                pattern="[0-9+\\-\\s\\(\\)]{10,20}"
                class="form-control"
                [class.is-invalid]="phoneField.invalid && phoneField.touched"
                #phoneField="ngModel"
              >
              <div *ngIf="phoneField.invalid && phoneField.touched" class="invalid-feedback">
                <div *ngIf="phoneField.errors?.['required']">Le téléphone est obligatoire</div>
                <div *ngIf="phoneField.errors?.['pattern']">Format téléphone invalide</div>
              </div>
            </div>

            <div class="form-group">
              <label for="rue">Adresse</label>
              <input
                type="text"
                id="rue"
                name="rue"
                [(ngModel)]="formData.rue"
                maxlength="255"
                class="form-control"
              >
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="ville">Ville *</label>
                <input
                  type="text"
                  id="ville"
                  name="ville"
                  [(ngModel)]="formData.ville"
                  required
                  maxlength="100"
                  class="form-control"
                  [class.is-invalid]="villeField.invalid && villeField.touched"
                  #villeField="ngModel"
                >
                <div *ngIf="villeField.invalid && villeField.touched" class="invalid-feedback">
                  <div *ngIf="villeField.errors?.['required']">La ville est obligatoire</div>
                </div>
              </div>

              <div class="form-group">
                <label for="codePostal">Code Postal *</label>
                <input
                  type="text"
                  id="codePostal"
                  name="codePostal"
                  [(ngModel)]="formData.codePostal"
                  required
                  pattern="[0-9]{4,10}"
                  maxlength="10"
                  class="form-control"
                  [class.is-invalid]="codePostalField.invalid && codePostalField.touched"
                  #codePostalField="ngModel"
                >
                <div *ngIf="codePostalField.invalid && codePostalField.touched" class="invalid-feedback">
                  <div *ngIf="codePostalField.errors?.['required']">Le code postal est obligatoire</div>
                  <div *ngIf="codePostalField.errors?.['pattern']">Format invalide (4-10 chiffres)</div>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" (click)="closeForm()">
                Annuler
              </button>
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="clientForm.invalid || formLoading()"
              >
                <i *ngIf="formLoading()" class="fas fa-spinner fa-spin"></i>
                {{ isEditMode() ? 'Modifier' : 'Créer' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Client Details Modal -->
      <div *ngIf="showDetails()" class="modal-overlay" (click)="closeDetails()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Détails du Client</h3>
            <button class="close-btn" (click)="closeDetails()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="client-details" *ngIf="selectedClient()">
            <div class="detail-item">
              <strong>Nom complet:</strong> {{ selectedClient()?.firstName }} {{ selectedClient()?.lastName }}
            </div>
            <div class="detail-item">
              <strong>Email:</strong> {{ selectedClient()?.email }}
            </div>
            <div class="detail-item">
              <strong>Téléphone:</strong> {{ selectedClient()?.phoneNumber }}
            </div>
            <div class="detail-item">
              <strong>Adresse complète:</strong>
              {{ selectedClient()?.rue ? selectedClient()?.rue + ', ' : '' }}{{ selectedClient()?.ville }} {{ selectedClient()?.codePostal }}
            </div>
            <div class="detail-item">
              <strong>Créé le:</strong> {{ selectedClient()?.createdAt | date:'dd/MM/yyyy HH:mm' }}
            </div>
            <div class="detail-item">
              <strong>Modifié le:</strong> {{ selectedClient()?.updatedAt | date:'dd/MM/yyyy HH:mm' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .clients-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .filters {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      align-items: center;
    }

    .search-input {
      flex: 1;
      max-width: 250px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    /* Reuse common styles from zones component */
    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .table th,
    .table td {
      padding: 12px 8px;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }

    .table th {
      background-color: #f8f9fa;
      font-weight: 600;
      font-size: 13px;
    }

    .client-row:hover {
      background-color: #f8f9fa;
    }

    .actions {
      display: flex;
      gap: 5px;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-info {
      background-color: #17a2b8;
      color: white;
    }

    .btn-warning {
      background-color: #ffc107;
      color: #212529;
    }

    .btn-danger {
      background-color: #dc3545;
      color: white;
    }

    .btn-sm {
      padding: 4px 8px;
      font-size: 12px;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #dee2e6;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .client-form {
      padding: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }

    .form-control {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ced4da;
      border-radius: 4px;
      font-size: 14px;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
    }

    .form-control.is-invalid {
      border-color: #dc3545;
    }

    .invalid-feedback {
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;
    }

    .client-details {
      padding: 20px;
    }

    .detail-item {
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #f0f0f0;
    }

    .detail-item:last-child {
      border-bottom: none;
    }

    .loading,
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #6c757d;
    }

    .alert {
      padding: 12px;
      margin-bottom: 20px;
      border-radius: 4px;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .alert-success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      padding: 20px;
      border-top: 1px solid #dee2e6;
    }

    .page-info {
      font-size: 14px;
      color: #6c757d;
    }
  `]
})
export class Clients implements OnInit {
  // State signals
  clients = signal<ClientModel[]>([]);
  loading = signal(true);
  formLoading = signal(false);
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  pageSize = signal(10);

  // Modal states
  showForm = signal(false);
  showDetails = signal(false);
  isEditMode = signal(false);
  selectedClient = signal<ClientModel | null>(null);

  // Messages
  errorMessage = signal('');
  successMessage = signal('');

  // Form data
  formData = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    rue: '',
    ville: '',
    codePostal: ''
  };

  // Filters
  searchTerm = '';
  cityFilter = '';

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.loading.set(true);
    this.clearMessages();

    const params: any = {};
    if (this.searchTerm.trim()) {
      params.search = this.searchTerm.trim();
    }
    if (this.cityFilter.trim()) {
      params.city = this.cityFilter.trim();
    }

    this.clientService.getPaginated(
      this.currentPage(),
      this.pageSize(),
      ['lastName,ASC', 'firstName,ASC'],
      params
    ).subscribe({
      next: (page: Page<ClientModel>) => {
        this.clients.set(page.content);
        this.totalPages.set(page.totalPages);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading clients:', error);
        this.errorMessage.set('Erreur lors du chargement des clients');
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    this.currentPage.set(0);
    this.loadClients();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.cityFilter = '';
    this.currentPage.set(0);
    this.loadClients();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadClients();
  }

  openCreateForm(): void {
    this.formData = {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      rue: '',
      ville: '',
      codePostal: ''
    };
    this.isEditMode.set(false);
    this.showForm.set(true);
  }

  viewClient(client: ClientModel): void {
    this.selectedClient.set(client);
    this.showDetails.set(true);
  }

  editClient(client: ClientModel): void {
    this.formData = {
      firstName: client.firstName,
      lastName: client.lastName,
      email: client.email,
      phoneNumber: client.phoneNumber,
      rue: client.rue || '',
      ville: client.ville,
      codePostal: client.codePostal
    };
    this.selectedClient.set(client);
    this.isEditMode.set(true);
    this.showForm.set(true);
  }

  saveClient(): void {
    this.formLoading.set(true);
    this.clearMessages();

    const clientData = {
      firstName: this.formData.firstName,
      lastName: this.formData.lastName,
      email: this.formData.email,
      phoneNumber: this.formData.phoneNumber,
      rue: this.formData.rue,
      ville: this.formData.ville,
      codePostal: this.formData.codePostal
    };

    if (this.isEditMode() && this.selectedClient()) {
      // Update existing client
      this.clientService.update(this.selectedClient()!.id, clientData).subscribe({
        next: (updatedClient) => {
          this.updateClientInList(updatedClient);
          this.closeForm();
          this.successMessage.set('Client modifié avec succès');
          this.formLoading.set(false);
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error updating client:', error);
          this.errorMessage.set('Erreur lors de la modification');
          this.formLoading.set(false);
        }
      });
    } else {
      // Create new client
      this.clientService.create(clientData).subscribe({
        next: (newClient) => {
          this.loadClients(); // Reload to get updated list
          this.closeForm();
          this.successMessage.set('Client créé avec succès');
          this.formLoading.set(false);
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error creating client:', error);
          this.errorMessage.set('Erreur lors de la création');
          this.formLoading.set(false);
        }
      });
    }
  }

  deleteClient(clientId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      this.clientService.delete(clientId).subscribe({
        next: () => {
          this.clients.set(this.clients().filter(c => c.id !== clientId));
          this.totalElements.set(this.totalElements() - 1);
          this.successMessage.set('Client supprimé avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error deleting client:', error);
          this.errorMessage.set('Erreur lors de la suppression');
        }
      });
    }
  }

  closeForm(): void {
    this.showForm.set(false);
    this.selectedClient.set(null);
    this.formData = {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      rue: '',
      ville: '',
      codePostal: ''
    };
  }

  closeDetails(): void {
    this.showDetails.set(false);
    this.selectedClient.set(null);
  }

  private updateClientInList(updatedClient: ClientModel): void {
    const clients = this.clients();
    const index = clients.findIndex(c => c.id === updatedClient.id);
    if (index !== -1) {
      clients[index] = updatedClient;
      this.clients.set([...clients]);
    }
  }

  private clearMessages(): void {
    setTimeout(() => {
      this.errorMessage.set('');
      this.successMessage.set('');
    }, 5000);
  }
}
