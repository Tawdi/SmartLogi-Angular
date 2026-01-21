import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ColisService, ColisResponseDTO } from '../../../core/services/colis.service';
import { ColisModel } from '../../../core/models/delivery/colis.model';
import { ColisRequestDTO } from '../../../core/models/delivery/colis-request.dto';
import { ColisFiltersComponent } from './components/colis-filters/colis-filters';
import { ColisTableComponent } from './components/colis-table/colis-table';
import { ColisFormComponent } from './components/colis-form/colis-form';
import { ColisDetailsModalComponent } from './components/colis-details-modal/colis-details-modal';
import { CommonModule } from '@angular/common';
import {FilterConfig} from '../../../core/models/spring/filter.model';

@Component({
  selector: 'app-colis-list',
  standalone: true,
  imports: [
    CommonModule,
    ColisFiltersComponent,
    ColisTableComponent,
    ColisFormComponent,
    ColisDetailsModalComponent
  ],
  templateUrl: './colis.html',
  styleUrl: './colis.css',
})
export class ColisComponent implements OnInit {
  // Signals for reactive state
  colisList = signal<ColisModel[]>([]);
  loading = signal(true);
  totalColis = signal(0);
  currentPage = signal(0);
  pageSize = signal(10);

  // Modal and form states
  showForm = signal(false);
  showDetailsModal = signal(false);
  selectedColis = signal<ColisModel | undefined>(undefined);
  isEditMode = signal(false);

  // Success/Error messages
  successMessage = signal('');
  errorMessage = signal('');

  // Form
  filterForm: FormGroup;

  private colisService = inject(ColisService);
  private fb = inject(FormBuilder);

  filters = signal<FilterConfig>({
    search: '',
    filters: []
  });


  constructor() {
    this.filterForm = this.fb.group({
      statut: [''],
      priorite: [''],
      zone: [''],
      reference: ['']
    });
  }

  // Helper method to convert DTO to Model format
  private convertDtoToModel(dto: ColisResponseDTO): ColisModel {
    return {
      ...dto,
      poids: dto.poids.toString() // Convert number to string for ColisModel compatibility
    } as unknown as ColisModel;
  }

  ngOnInit(): void {
    this.loadColis();
  }

  loadColis(): void {
    this.loading.set(true);

    // const filters = this.filterForm.value;

    const currentFilters = this.buildFilters();

    this.colisService.getPaginated(this.currentPage(), this.pageSize(), ['createdAt,DESC'] , currentFilters).subscribe({
      next: (response) => {
        // Handle response with type conversion
        this.colisList.set(response.content.map(dto => this.convertDtoToModel(dto)));
        this.totalColis.set(response.totalElements);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading colis:', error);
        this.loading.set(false);
        this.errorMessage.set('Erreur lors du chargement des colis');
        this.clearMessages();
      }
    });
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadColis();
  }

  resetFilters(): void {
    this.filterForm.reset({
      statut: '',
      priorite: '',
      zone: '',
      reference: ''
    });
    this.currentPage.set(0);
    this.loadColis();
  }

  viewDetails(id: string): void {
    // Fetch fresh data from API for detailed view
    this.colisService.getById(id).subscribe({
      next: (colis) => {
        const convertedColis = this.convertDtoToModel(colis);
        this.selectedColis.set(convertedColis);
        this.showDetailsModal.set(true);
      },
      error: (error) => {
        console.error('Error loading colis details:', error);
        this.errorMessage.set('Erreur lors du chargement des détails du colis');
        this.clearMessages();

        // Fallback to cached data if API fails
        const colis = this.colisList().find(c => c.id === id);
        if (colis) {
          this.selectedColis.set(colis);
          this.showDetailsModal.set(true);
        }
      }
    });
  }

  editColis(id: string): void {
    // Fetch fresh data from API for editing
    this.colisService.getById(id).subscribe({
      next: (colis) => {
        const convertedColis = this.convertDtoToModel(colis);
        this.selectedColis.set(convertedColis);
        this.isEditMode.set(true);
        this.showForm.set(true);
      },
      error: (error) => {
        console.error('Error loading colis for edit:', error);
        this.errorMessage.set('Erreur lors du chargement du colis à modifier');
        this.clearMessages();

        // Fallback to cached data if API fails
        const colis = this.colisList().find(c => c.id === id);
        if (colis) {
          this.selectedColis.set(colis);
          this.isEditMode.set(true);
          this.showForm.set(true);
        }
      }
    });
  }

  deleteColis(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce colis ?')) {
      this.loading.set(true);

      this.colisService.delete(id).subscribe({
        next: () => {
          // Remove the colis from the list
          const updatedList = this.colisList().filter(c => c.id !== id);
          this.colisList.set(updatedList);
          this.totalColis.set(this.totalColis() - 1);

          this.loading.set(false);
          this.successMessage.set('Colis supprimé avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error deleting colis:', error);
          this.loading.set(false);
          this.errorMessage.set('Erreur lors de la suppression du colis');
          this.clearMessages();
        }
      });
    }
  }

  addColis(): void {
    this.selectedColis.set(undefined);
    this.isEditMode.set(false);
    this.showForm.set(true);
  }

  onColisSaved(colisRequest: ColisRequestDTO): void {
    this.loading.set(true);

    if (this.isEditMode() && this.selectedColis()) {
      // Update existing colis
      const colisId = this.selectedColis()!.id;
      this.colisService.update(colisId, colisRequest).subscribe({
        next: (updatedColis) => {
          // Convert the response to match ColisModel format
          const convertedColis = this.convertDtoToModel(updatedColis);

          // Update the colis in the list
          const updatedList = this.colisList().map(c =>
            c.id === colisId ? convertedColis : c
          );
          this.colisList.set(updatedList);

          this.loading.set(false);
          this.showForm.set(false);
          this.successMessage.set('Colis modifié avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error updating colis:', error);
          this.loading.set(false);
          this.errorMessage.set('Erreur lors de la modification du colis');
          this.clearMessages();
        }
      });
    } else {
      // Create new colis
      this.colisService.create(colisRequest).subscribe({
        next: (createdColis) => {
          // Convert the response to match ColisModel format
          const convertedColis = this.convertDtoToModel(createdColis);

          // Add the new colis to the beginning of the list
          const updatedList = [convertedColis, ...this.colisList()];
          this.colisList.set(updatedList);
          this.totalColis.set(this.totalColis() + 1);

          this.loading.set(false);
          this.showForm.set(false);
          this.successMessage.set('Colis créé avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error creating colis:', error);
          this.loading.set(false);
          this.errorMessage.set('Erreur lors de la création du colis');
          this.clearMessages();
        }
      });
    }
  }

  onFormCancelled(): void {
    this.showForm.set(false);
    this.selectedColis.set(undefined);
  }

  onDetailsModalClosed(): void {
    this.showDetailsModal.set(false);
    this.selectedColis.set(undefined);
  }

  onEditFromModal(id: string): void {
    this.showDetailsModal.set(false);
    this.editColis(id);
  }

  onDeleteFromModal(id: string): void {
    this.showDetailsModal.set(false);
    this.deleteColis(id);
  }

  private clearMessages(): void {
    setTimeout(() => {
      this.successMessage.set('');
      this.errorMessage.set('');
    }, 3000);
  }

  private buildFilters(): FilterConfig {
    const formValue = this.filterForm.value;

    const filters: FilterConfig = {
      search: formValue.reference || '',
      filters: []
    };

    if (formValue.statut && formValue.statut !== '') {
      filters.filters!.push({
        field: 'statut',
        op: 'eq',
        value: formValue.statut
      });
    }

    if (formValue.priorite && formValue.priorite !== '') {
      filters.filters!.push({
        field: 'priorite',
        op: 'eq',
        value: formValue.priorite
      });
    }

    if (formValue.zone && formValue.zone !== '') {
      filters.filters!.push({
        field: 'zone.name',
        op: 'like',
        value: formValue.zone
      });
    }

    return filters;
  }

}
