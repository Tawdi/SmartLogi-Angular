import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientModel } from '../../../../../core/models/master/client.model';
import { UiModalComponent, UiButtonComponent } from '../../../../../shared/ui-components';

@Component({
  selector: 'app-client-details-modal',
  standalone: true,
  imports: [CommonModule, UiModalComponent, UiButtonComponent],
  template: `
    <ui-modal
      [visible]="visible"
      title="Détails du Client"
      size="lg"
      (closed)="onClose()"
    >
      <div *ngIf="client" class="space-y-6">
        <!-- Personal Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-primary">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Prénom:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.firstName }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-primary">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Nom:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.lastName }}</span>
          </div>
        </div>

        <!-- Contact Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-blue-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Email:</span>
            <div class="flex items-center">
              <i class="fas fa-envelope text-blue-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.email }}</span>
            </div>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-blue-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Téléphone:</span>
            <div class="flex items-center">
              <i class="fas fa-phone text-blue-500 mr-2"></i>
              <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.phoneNumber }}</span>
            </div>
          </div>
        </div>

        <!-- Address Information -->
        <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
          <div class="flex items-center mb-3">
            <i class="fas fa-map-marker-alt text-green-600 dark:text-green-400 mr-2"></i>
            <span class="text-sm font-semibold text-green-800 dark:text-green-300">Adresse</span>
          </div>
          <div class="space-y-2">
            <div class="text-sm text-green-700 dark:text-green-300">
              <strong>Rue:</strong> {{ client.rue }}
            </div>
            <div class="flex items-center space-x-4">
              <div class="text-sm text-green-700 dark:text-green-300">
                <strong>Ville:</strong> {{ client.ville }}
              </div>
              <div>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {{ client.codePostal }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Metadata -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-gray-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Créé le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>

          <div class="bg-gray-50 dark:bg-card-foreground/50 p-4 rounded-lg border-l-4 border-gray-500">
            <span class="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Modifié le:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ client.updatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
        </div>

        <!-- Client Statistics -->
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <div class="flex items-center mb-2">
            <i class="fas fa-chart-bar text-blue-600 dark:text-blue-400 mr-2"></i>
            <span class="text-sm font-semibold text-blue-800 dark:text-blue-300">Informations Client</span>
          </div>
          <p class="text-sm text-blue-700 dark:text-blue-300">
            Ce client est enregistré depuis le {{ client.createdAt | date:'dd/MM/yyyy' }}.
            Il peut passer des commandes et suivre ses livraisons.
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
export class ClientDetailsModalComponent {
  @Input() client?: ClientModel;
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();
  @Output() edit = new EventEmitter<ClientModel>();

  onClose(): void {
    this.closed.emit();
  }

  onEdit(): void {
    if (this.client) {
      this.edit.emit(this.client);
    }
  }
}
