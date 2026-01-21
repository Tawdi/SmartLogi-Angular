import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientModel } from '../../../../../core/models/master/client.model';
import { UiButtonComponent } from '../../../../../shared/ui-components';

@Component({
  selector: 'app-client-table',
  standalone: true,
  imports: [CommonModule, UiButtonComponent],
  template: `
    <!-- Clients Table -->
    <div class="bg-white dark:bg-card border border-gray-200 dark:border-border rounded-lg shadow-sm overflow-hidden">
      <!-- Table Header -->
      <div class="px-6 py-4 border-b border-gray-200 dark:border-border">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
          <i class="fas fa-users mr-2 text-primary"></i>
          Liste des Clients
        </h3>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="p-8 text-center">
        <div class="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm text-gray-500 dark:text-gray-400">
          <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Chargement des clients...
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && clients.length === 0" class="p-12 text-center">
        <div class="mx-auto h-24 w-24 text-gray-300 dark:text-gray-600 mb-4">
          <i class="fas fa-users fa-3x"></i>
        </div>
        <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Aucun client trouvé</h3>
        <p class="text-gray-500 dark:text-gray-400 mb-4">Commencez par créer votre premier client.</p>
      </div>

      <!-- Table Content -->
      <div *ngIf="!loading && clients.length > 0" class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-border">
          <thead class="bg-gray-50 dark:bg-card-foreground/50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Client
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Adresse
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Créé le
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-card divide-y divide-gray-200 dark:divide-border">
            <tr *ngFor="let client of clients; trackBy: trackByClientId"
                class="hover:bg-gray-50 dark:hover:bg-card-foreground/30 transition-colors duration-150">

              <!-- Client Info -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span class="text-sm font-medium text-primary">
                        {{ (client.firstName.charAt(0) || '') + (client.lastName.charAt(0) || '') }}
                      </span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {{ client.firstName }} {{ client.lastName }}
                    </div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      Client ID: {{ client.id }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Contact Info -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-gray-100">
                  <div class="flex items-center mb-1">
                    <i class="fas fa-envelope text-gray-400 mr-2 w-4"></i>
                    {{ client.email }}
                  </div>
                  <div class="flex items-center">
                    <i class="fas fa-phone text-gray-400 mr-2 w-4"></i>
                    {{ client.phoneNumber }}
                  </div>
                </div>
              </td>

              <!-- Address -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-gray-100">
                  <div class="flex items-center mb-1">
                    <i class="fas fa-city text-gray-400 mr-2 w-4"></i>
                    {{ client.ville }}
                  </div>
                  <div class="flex items-center" *ngIf="client.codePostal">
                    <i class="fas fa-map-pin text-gray-400 mr-2 w-4"></i>
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {{ client.codePostal }}
                    </span>
                  </div>
                </div>
              </td>

              <!-- Created Date -->
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {{ client.createdAt | date:'dd/MM/yyyy HH:mm' }}
              </td>

              <!-- Actions -->
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <div class="flex items-center justify-center space-x-2">
                  <ui-button
                    variant="info"
                    size="sm"
                    icon="fas fa-eye"
                    (clicked)="onView(client)"
                    [title]="'Voir les détails'"
                  ></ui-button>
                  <ui-button
                    variant="warning"
                    size="sm"
                    icon="fas fa-edit"
                    (clicked)="onEdit(client)"
                    [title]="'Modifier'"
                  ></ui-button>
                  <ui-button
                    variant="danger"
                    size="sm"
                    icon="fas fa-trash"
                    (clicked)="onDelete(client.id)"
                    [title]="'Supprimer'"
                  ></ui-button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrl: './client-table.component.css'
})
export class ClientTableComponent {
  @Input() clients: ClientModel[] = [];
  @Input() loading = false;

  @Output() view = new EventEmitter<ClientModel>();
  @Output() edit = new EventEmitter<ClientModel>();
  @Output() delete = new EventEmitter<string>();

  onView(client: ClientModel): void {
    this.view.emit(client);
  }

  onEdit(client: ClientModel): void {
    this.edit.emit(client);
  }

  onDelete(clientId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      this.delete.emit(clientId);
    }
  }

  trackByClientId(index: number, client: ClientModel): string {
    return client.id;
  }
}
