import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientService } from '../../../core/services/client.service';
import { ClientModel } from '../../../core/models/master/client.model';
import { Page } from '../../../core/models/spring';
import { UiButtonComponent, UiAlertComponent } from '../../../shared/ui-components';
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
    ClientFiltersComponent,
    ClientTableComponent,
    ClientFormComponent,
    ClientDetailsModalComponent
  ],
  templateUrl: './clients.component.html',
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
