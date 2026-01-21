import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZoneService } from '../../../core/services/zone.service';
import { ZoneModel } from '../../../core/models/master/zone.model';
import { Page } from '../../../core/services';
import { UiButtonComponent, UiAlertComponent, UiPaginationComponent } from '../../../shared/ui-components';
import {
  ZoneFormComponent,
  ZoneFormData,
  ZoneTableComponent,
  ZoneDetailsModalComponent,
  ZoneFiltersComponent,
  ZoneFilters
} from './components';

@Component({
  selector: 'app-zones',
  standalone: true,
  imports: [
    CommonModule,
    UiButtonComponent,
    UiAlertComponent,
    ZoneFormComponent,
    ZoneTableComponent,
    ZoneDetailsModalComponent,
    ZoneFiltersComponent
  ],
  templateUrl: './zones.html',
  styleUrl: './zones.css'
})
export class ZonesComponent implements OnInit {
  // Data signals
  zones = signal<ZoneModel[]>([]);
  selectedZone = signal<ZoneModel | null>(null);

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

  // Filter signals
  filters = signal<ZoneFilters>({ searchTerm: '' });

  constructor(private zoneService: ZoneService) {}

  ngOnInit(): void {
    this.loadZones();
  }  // Data loading
  loadZones(): void {
    this.loading.set(true);
    const filters = this.filters();

    // Prepare search parameters
    const searchParams = filters.searchTerm ? { search: filters.searchTerm } : {};

    this.zoneService.getPaginated(this.currentPage(), this.pageSize, [], searchParams).subscribe({
      next: (response: Page<ZoneModel>) => {
        this.zones.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading zones:', error);
        this.errorMessage.set('Erreur lors du chargement des zones');
        this.loading.set(false);
      }
    });
  }

  // Form actions
  openCreateForm(): void {
    this.selectedZone.set(null);
    this.isEditMode.set(false);
    this.showForm.set(true);
  }

  openEditForm(zone: ZoneModel): void {
    this.selectedZone.set(zone);
    this.isEditMode.set(true);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.selectedZone.set(null);
  }

  // Details modal actions
  openDetails(zone: ZoneModel): void {
    this.selectedZone.set(zone);
    this.showDetails.set(true);
  }

  closeDetails(): void {
    this.showDetails.set(false);
    this.selectedZone.set(null);
  }

  onEditFromDetails(zone: ZoneModel): void {
    this.closeDetails();
    this.openEditForm(zone);
  }

  onSaveZone(formData: ZoneFormData): void {
    const isEdit = this.isEditMode();
    const selectedZone = this.selectedZone();

    if (isEdit && selectedZone) {
      // Update existing zone
      this.zoneService.update(selectedZone.id, formData).subscribe({
        next: (updatedZone) => {
          this.updateZoneInList(updatedZone);
          this.closeForm();
          this.successMessage.set('Zone modifiée avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error updating zone:', error);
          this.errorMessage.set('Erreur lors de la modification');
        }
      });
    } else {
      // Create new zone
      this.zoneService.create(formData).subscribe({
        next: () => {
          this.loadZones(); // Reload to get the new zone with all data
          this.closeForm();
          this.successMessage.set('Zone créée avec succès');
          this.clearMessages();
        },
        error: (error) => {
          console.error('Error creating zone:', error);
          this.errorMessage.set('Erreur lors de la création');
        }
      });
    }
  }

  // Delete action
  onDeleteZone(zoneId: string): void {
    this.zoneService.delete(zoneId).subscribe({
      next: () => {
        this.zones.set(this.zones().filter(z => z.id !== zoneId));
        this.totalElements.set(this.totalElements() - 1);
        this.successMessage.set('Zone supprimée avec succès');
        this.clearMessages();
      },
      error: (error) => {
        console.error('Error deleting zone:', error);
        this.errorMessage.set('Erreur lors de la suppression');
      }
    });
  }

  // Filter actions
  onFiltersApplied(newFilters: ZoneFilters): void {
    this.filters.set(newFilters);
    this.currentPage.set(0); // Reset to first page
    this.loadZones();
  }

  onFiltersReset(): void {
    this.filters.set({ searchTerm: '' });
    this.currentPage.set(0);
    this.loadZones();
  }

  // Pagination actions
  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadZones();
  }

  goToFirstPage(): void {
    this.goToPage(0);
  }

  goToLastPage(): void {
    this.goToPage(this.totalPages() - 1);
  }

  goToPreviousPage(): void {
    if (this.currentPage() > 0) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  goToNextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  // Helper methods
  Math = Math; // Expose Math to template

  private updateZoneInList(updatedZone: ZoneModel): void {
    const zones = this.zones();
    const index = zones.findIndex(z => z.id === updatedZone.id);
    if (index !== -1) {
      zones[index] = updatedZone;
      this.zones.set([...zones]);
    }
  }

  private clearMessages(): void {
    setTimeout(() => {
      this.errorMessage.set('');
      this.successMessage.set('');
    }, 5000);
  }
}
