import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import {ColisStatus} from '../../../../../core/models/delivery/colis.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span [ngClass]="getStatusClass()" class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
      {{ getStatusLabel() }}
    </span>
  `,
  styles: ``
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: ColisStatus;

  private statusClasses: Record<ColisStatus, string> = {
    [ColisStatus.CREATED]: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    [ColisStatus.COLLECTED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    [ColisStatus.IN_STOCK]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    [ColisStatus.IN_TRANSIT]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    [ColisStatus.DELIVERED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
  };

  private statusLabels: Record<ColisStatus, string> = {
    [ColisStatus.CREATED]: 'Créé',
    [ColisStatus.COLLECTED]: 'Collecté',
    [ColisStatus.IN_STOCK]: 'En stock',
    [ColisStatus.IN_TRANSIT]: 'En transit',
    [ColisStatus.DELIVERED]: 'Livré'
  };

  getStatusClass(): string {
    return this.statusClasses[this.status] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  }

  getStatusLabel(): string {
    return this.statusLabels[this.status] || this.status;
  }
}
