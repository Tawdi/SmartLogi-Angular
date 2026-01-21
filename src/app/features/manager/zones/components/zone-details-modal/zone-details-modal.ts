import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { UiModalComponent, UiButtonComponent } from '../../../../../shared/ui-components';

@Component({
  selector: 'app-zone-details-modal',
  standalone: true,
  imports: [CommonModule, UiModalComponent, UiButtonComponent],
  template: `
    <ui-modal
      [visible]="visible"
      title="Détails de la Zone"
      size="lg"
      (closed)="onClose()"
    >
      <div *ngIf="zone" class="space-y-6">
        <!-- Basic Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-primary">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Nom de la Zone:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ zone.name }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-blue-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Code Postal:</span>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              {{ zone.codePostal }}
            </span>
          </div>
        </div>

        <!-- Metadata -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-green-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Créé le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ zone.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-green-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Modifié le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ zone.updatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
        </div>

        <!-- Additional Information Section -->
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <div class="flex items-center mb-2">
            <i class="fas fa-info-circle text-blue-600 dark:text-blue-400 mr-2"></i>
            <span class="text-sm font-semibold text-blue-800 dark:text-blue-300">Informations sur la Zone</span>
          </div>
          <p class="text-sm text-blue-700 dark:text-blue-300">
            Cette zone couvre le secteur avec le code postal {{ zone.codePostal }}.
            Elle peut être assignée à des chauffeurs pour organiser les livraisons.
          </p>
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
export class ZoneDetailsModalComponent {
  @Input() zone?: ZoneModel;
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();
  @Output() edit = new EventEmitter<ZoneModel>();

  onClose(): void {
    this.closed.emit();
  }

  onEdit(): void {
    if (this.zone) {
      this.edit.emit(this.zone);
    }
  }
}
