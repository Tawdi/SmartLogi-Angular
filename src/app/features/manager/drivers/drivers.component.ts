import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DriverService } from '../../../core/services/driver.service';
import { ZoneService } from '../../../core/services/zone.service';
import { DriverModel } from '../../../core/models/master/driver.model';
import { ZoneModel } from '../../../core/models/master/zone.model';
import { Page } from '../../../core/models/spring';
import { UiButtonComponent, UiAlertComponent, UiPaginationComponent } from '../../../shared/ui-components';
import {
  DriverFormComponent,
  DriverFormData,
  DriverTableComponent,
  DriverDetailsModalComponent
} from './components';
import { DriverFiltersComponent, DriverFilters } from './components/driver-filters/driver-filters.component';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [
    CommonModule,
    UiButtonComponent,
    UiAlertComponent,
    UiPaginationComponent,
    DriverFormComponent,
    DriverTableComponent,
    DriverDetailsModalComponent,
    DriverFiltersComponent
  ],
  templateUrl: './drivers.component.html',
  styleUrl: './drivers.component.css'
})
export class DriversComponent implements OnInit {
  // Data signals
  drivers = signal<DriverModel[]>([]);
  availableZones = signal<ZoneModel[]>([]);
  selectedDriver = signal<DriverModel | null>(null);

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
  currentFilters = signal<DriverFilters>({
    searchTerm: '',
    email: '',
    zoneId: ''
  });

  constructor(
    private driverService: DriverService,
    private zoneService: ZoneService
  ) {}

  ngOnInit(): void {
    this.loadZones();
    this.loadDrivers();
  }

  // Data loading methods
  loadZones(): void {
    this.zoneService.getAll().subscribe({
      next: (zones: ZoneModel[]) => {
        this.availableZones.set(zones);
      },
      error: (error: any) => {
        console.error('Error loading zones:', error);
        this.errorMessage.set('Erreur lors du chargement des zones');
      }
    });
  }

  loadDrivers(page: number = 0): void {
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
    if (filters.zoneId) {
      searchParams.zoneId = filters.zoneId;
    }

    this.driverService.getPaginated(page, this.pageSize, ['createdAt,desc'], searchParams).subscribe({
      next: (page: Page<DriverModel>) => {
        this.drivers.set(page.content);
        this.currentPage.set(page.number);
        this.totalPages.set(page.totalPages);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading drivers:', error);
        this.errorMessage.set('Erreur lors du chargement des chauffeurs');
        this.loading.set(false);
      }
    });
  }

  // Form event handlers
  onCreateDriver(): void {
    this.selectedDriver.set(null);
    this.isEditMode.set(false);
    this.showForm.set(true);
  }

  onEditDriver(driver: DriverModel): void {
    this.selectedDriver.set(driver);
    this.isEditMode.set(true);
    this.showForm.set(true);
  }

  onViewDriver(driver: DriverModel): void {
    this.selectedDriver.set(driver);
    this.showDetails.set(true);
  }

  onDeleteDriver(driverId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce chauffeur ?')) {
      this.driverService.delete(driverId).subscribe({
        next: () => {
          this.loadDrivers(this.currentPage());
          this.successMessage.set('Chauffeur supprimé avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error deleting driver:', error);
          this.errorMessage.set('Erreur lors de la suppression');
        }
      });
    }
  }

  onSaveDriver(formData: DriverFormData): void {
    if (this.isEditMode() && this.selectedDriver()) {
      // Update existing driver
      this.driverService.update(this.selectedDriver()!.id, formData).subscribe({
        next: () => {
          this.loadDrivers(this.currentPage());
          this.closeForm();
          this.successMessage.set('Chauffeur modifié avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error updating driver:', error);
          this.errorMessage.set('Erreur lors de la modification');
        }
      });
    } else {
      // Create new driver
      this.driverService.create(formData).subscribe({
        next: () => {
          this.loadDrivers(this.currentPage());
          this.closeForm();
          this.successMessage.set('Chauffeur créé avec succès');
          this.clearMessages();
        },
        error: (error: any) => {
          console.error('Error creating driver:', error);
          this.errorMessage.set('Erreur lors de la création');
        }
      });
    }
  }

  // Modal event handlers
  closeForm(): void {
    this.showForm.set(false);
    this.selectedDriver.set(null);
  }

  closeDetails(): void {
    this.showDetails.set(false);
    this.selectedDriver.set(null);
  }

  // Filter event handlers
  onFiltersApplied(filters: DriverFilters): void {
    this.currentFilters.set(filters);
    this.currentPage.set(0);
    this.loadDrivers(0);
  }

  onFiltersReset(): void {
    this.currentFilters.set({
      searchTerm: '',
      email: '',
      zoneId: ''
    });
    this.currentPage.set(0);
    this.loadDrivers(0);
  }

  // Pagination event handlers
  onPageChange(page: number): void {
    this.loadDrivers(page);
  }

  // Utility methods
  getZoneName(zoneId?: string): string {
    if (!zoneId) return 'Non assigné';
    const zone = this.availableZones().find(z => z.id === zoneId);
    return zone ? zone.name : 'Zone inconnue';
  }

  private clearMessages(): void {
    setTimeout(() => {
      this.errorMessage.set('');
      this.successMessage.set('');
    }, 5000);
  }
}
