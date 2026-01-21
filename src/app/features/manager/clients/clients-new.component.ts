import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientService } from '../../../core/services/client.service';
import { ClientModel } from '../../../core/models/master/client.model';
import { Page } from '../../../core/models/spring';
import { UiButtonComponent, UiAlertComponent, UiPaginationComponent } from '../../../shared/ui-components';
import {
  ClientFiltersComponent,
  ClientFilters,
  ClientTableComponent,
  ClientFormComponent,
  ClientFormData,
  ClientDetailsModalComponent
} from './components';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    UiButtonComponent,
    UiAlertComponent,
    UiPaginationComponent,
    ClientFiltersComponent,
    ClientTableComponent,
    ClientFormComponent,
    ClientDetailsModalComponent
  ],
  template: `
    <div class="container mx-auto p-4 lg:p-6 space-y-6">

      <!-- Success/Error Messages -->
      <ui-alert *ngIf="successMessage()" type="success" [visible]="!!successMessage()">
        {{ successMessage() }}
      </ui-alert>

      <ui-alert *ngIf="errorMessage()" type="error" [visible]="!!errorMessage()">
        {{ errorMessage() }}
      </ui-alert>

      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 class="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-100 font-poppins">
            Gestion des Clients
          </h2>
          <p class="text-gray-600 dark:text-gray-400 mt-1">
            {{ totalElements() }} client{{ totalElements() !== 1 ? 's' : '' }} au total
          </p>
        </div>
        <ui-button
          variant="primary"
          icon="fas fa-plus"
          (clicked)="onCreateClient()"
          class="shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
        >
          Nouveau Client
        </ui-button>
      </div>

      <!-- Filters Component -->
      <app-client-filters
        [filters]="currentFilters()"
        [loading]="loading()"
        (filtersApplied)="onFiltersApplied($event)"
        (filtersReset)="onFiltersReset()"
      ></app-client-filters>

      <!-- Clients Table Component -->
      <app-client-table
        [clients]="clients()"
        [loading]="loading()"
        (view)="onViewClient($event)"
        (edit)="onEditClient($event)"
        (delete)="onDeleteClient($event)"
      ></app-client-table>

      <!-- Pagination -->
      <div *ngIf="totalPages() > 1" class="flex flex-col sm:flex-row justify-between items-center gap-4 py-4 px-6 bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border">
        <!-- Page Info -->
        <div class="text-sm text-gray-600 dark:text-gray-400">
          Affichage de {{ currentPage() * pageSize + 1 }} à {{ Math.min((currentPage() + 1) * pageSize, totalElements()) }}
          sur {{ totalElements() }} clients
        </div>

        <!-- Pagination Controls -->
        <div class="flex items-center gap-2">
          <ui-button
            variant="secondary"
            size="sm"
            [disabled]="currentPage() === 0"
            (clicked)="onPageChange(0)"
          >
            <i class="fas fa-angle-double-left"></i>
          </ui-button>

          <ui-button
            variant="secondary"
            size="sm"
            [disabled]="currentPage() === 0"
            (clicked)="onPageChange(currentPage() - 1)"
          >
            <i class="fas fa-angle-left"></i>
          </ui-button>

          <span class="px-3 py-1 text-sm bg-primary text-white rounded">
            {{ currentPage() + 1 }}
          </span>

          <ui-button
            variant="secondary"
            size="sm"
            [disabled]="currentPage() === totalPages() - 1"
            (clicked)="onPageChange(currentPage() + 1)"
          >
            <i class="fas fa-angle-right"></i>
          </ui-button>

          <ui-button
            variant="secondary"
            size="sm"
            [disabled]="currentPage() === totalPages() - 1"
            (clicked)="onPageChange(totalPages() - 1)"
          >
            <i class="fas fa-angle-double-right"></i>
          </ui-button>
        </div>
      </div>

      <!-- Client Form Modal -->
      <app-client-form
        *ngIf="showForm()"
        [client]="selectedClient() || undefined"
        [isEdit]="isEditMode()"
        (save)="onSaveClient($event)"
        (cancel)="closeForm()"
      ></app-client-form>

      <!-- Client Details Modal -->
      <app-client-details-modal
        [visible]="showDetails()"
        [client]="selectedClient() || undefined"
        (closed)="closeDetails()"
        (edit)="onEditFromDetails($event)"
      ></app-client-details-modal>

    </div>
  `,
  styleUrl: './clients.component.css'
})
export class ClientsComponent implements OnInit {
  // Data signals
  clients = signal<ClientModel[]>([]);
  selectedClient = signal<ClientModel | null>(null);

  // UI State signals
  loading = signal(false);
  showForm = signal(false);
  showDetails = signal(false);
  isEditMode = signal(false);

  // Message signals
  errorMessage = signal('');
  successMessage = signal('');

  // Pagination signals
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  pageSize = 10;

  // Filter state
  currentFilters = signal<ClientFilters>({
    searchTerm: '',
    email: '',
    ville: '',
    codePostal: ''
  });

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.loadClients();
  }

  // Data loading methods
  loadClients(page: number = 0): void {
    this.loading.set(true);
    this.clearMessages();

    // Build search parameters from filters
    const filters = this.currentFilters();
    const searchParams: any = {};

    if (filters.searchTerm) {
      searchParams.q = filters.searchTerm;
    }
    if (filters.email) {
      searchParams.email = filters.email;
    }
    if (filters.ville) {
      searchParams.ville = filters.ville;
    }
    if (filters.codePostal) {
      searchParams.codePostal = filters.codePostal;
    }

    this.clientService.getPaginated(page, this.pageSize, ['createdAt,desc'], searchParams).subscribe({
      next: (page: Page<ClientModel>) => {
        this.clients.set(page.content);
        this.currentPage.set(page.number);
        this.totalPages.set(page.totalPages);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading clients:', error);
        this.errorMessage.set('Erreur lors du chargement des clients');
        this.loading.set(false);
      }
    });
  }

  // Form event handlers
  onCreateClient(): void {
    this.selectedClient.set(null);
    this.isEditMode.set(false);
    this.showForm.set(true);
  }

  onEditClient(client: ClientModel): void {
    this.selectedClient.set(client);
    this.isEditMode.set(true);
    this.showForm.set(true);
  }

  onViewClient(client: ClientModel): void {
    this.selectedClient.set(client);
    this.showDetails.set(true);
  }

  onDeleteClient(clientId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      this.clientService.delete(clientId).subscribe({
        next: () => {
          this.loadClients(this.currentPage());
          this.successMessage.set('Client supprimé avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error deleting client:', error);
          this.errorMessage.set('Erreur lors de la suppression');
        }
      });
    }
  }

  onSaveClient(formData: ClientFormData): void {
    if (this.isEditMode() && this.selectedClient()) {
      // Update existing client
      this.clientService.update(this.selectedClient()!.id, formData).subscribe({
        next: () => {
          this.loadClients(this.currentPage());
          this.closeForm();
          this.successMessage.set('Client modifié avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error updating client:', error);
          this.errorMessage.set('Erreur lors de la modification');
        }
      });
    } else {
      // Create new client
      this.clientService.create(formData).subscribe({
        next: () => {
          this.loadClients(this.currentPage());
          this.closeForm();
          this.successMessage.set('Client créé avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error creating client:', error);
          this.errorMessage.set('Erreur lors de la création');
        }
      });
    }
  }

  // Modal event handlers
  closeForm(): void {
    this.showForm.set(false);
    this.selectedClient.set(null);
  }

  closeDetails(): void {
    this.showDetails.set(false);
    this.selectedClient.set(null);
  }

  onEditFromDetails(client: ClientModel): void {
    this.closeDetails();
    this.onEditClient(client);
  }

  // Filter event handlers
  onFiltersApplied(filters: ClientFilters): void {
    this.currentFilters.set(filters);
    this.currentPage.set(0);
    this.loadClients(0);
  }

  onFiltersReset(): void {
    this.currentFilters.set({
      searchTerm: '',
      email: '',
      ville: '',
      codePostal: ''
    });
    this.currentPage.set(0);
    this.loadClients(0);
  }

  // Pagination event handlers
  onPageChange(page: number): void {
    this.loadClients(page);
  }

  // Helper methods
  Math = Math; // Expose Math to template

  private clearMessages(): void {
    setTimeout(() => {
      this.errorMessage.set('');
      this.successMessage.set('');
    }, 5000);
  }
}
