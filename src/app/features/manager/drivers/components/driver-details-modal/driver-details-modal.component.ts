import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DriverModel } from '../../../../../core/models/master/driver.model';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { UiModalComponent, UiButtonComponent } from '../../../../../shared/ui-components';

@Component({
  selector: 'app-driver-details-modal',
  standalone: true,
  imports: [CommonModule, UiModalComponent, UiButtonComponent],
  template: `
    <ui-modal
      [visible]="visible"
      title="Détails du Chauffeur"
      size="lg"
      (closed)="onClose()"
    >
      <div *ngIf="driver" class="space-y-6">
        <!-- Personal Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-primary">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Prénom:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.firstName }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-primary">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Nom:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.lastName }}</span>
          </div>
        </div>

        <!-- Contact Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-blue-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Email:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.email }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-blue-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Téléphone:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.phoneNumber }}</span>
          </div>
        </div>

        <!-- Work Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-green-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Zone Assignée:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">
              <span *ngIf="getZoneName(driver.zoneAssigneeId); let zoneName"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {{ zoneName }}
              </span>
              <span *ngIf="!driver.zoneAssigneeId"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                Non assigné
              </span>
            </span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-green-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Véhicule:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.vehicule || 'Non spécifié' }}</span>
          </div>
        </div>

        <!-- Metadata -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-gray-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Créé le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-gray-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Modifié le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ driver.updatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
        </div>
      </div>

      <div slot="footer" class="flex gap-3">
        <ui-button variant="warning" icon="fas fa-edit" (clicked)="onEdit()">
          Modifier
        </ui-button>
        <ui-button variant="secondary" (clicked)="onClose()">
          Fermer
        </ui-button>
      </div>
    </ui-modal>
  `
})
export class DriverDetailsModalComponent {
  @Input() driver?: DriverModel;
  @Input() visible = false;
  @Input() availableZones: ZoneModel[] = [];
  @Output() closed = new EventEmitter<void>();
  @Output() edit = new EventEmitter<DriverModel>();

  onClose(): void {
    this.closed.emit();
  }

  onEdit(): void {
    if (this.driver) {
      this.edit.emit(this.driver);
      this.onClose();
    }
  }

  getZoneName(zoneId?: string): string {
    if (!zoneId) return '';
    const zone = this.availableZones.find(z => z.id === zoneId);
    return zone ? `${zone.name} (${zone.codePostal})` : '';
  }
}
