import { Component, Input } from '@angular/core';

import { NgClass } from '@angular/common';
import {Priorite} from '../../../../../core/models/delivery/colis.model';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span [ngClass]="getPriorityClass()" class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
      {{ getPriorityLabel() }}
    </span>
  `,
  styles: ``
})
export class PriorityBadgeComponent {
  @Input({ required: true }) priority!: Priorite;

  private priorityClasses: Record<Priorite, string> = {
    [Priorite.LOW]: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    [Priorite.MEDIUM]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    [Priorite.HIGH]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    [Priorite.URGENT]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  };

  private priorityLabels: Record<Priorite, string> = {
    [Priorite.LOW]: 'Basse',
    [Priorite.MEDIUM]: 'Moyenne',
    [Priorite.HIGH]: 'Haute',
    [Priorite.URGENT]: 'Urgente'
  };

  getPriorityClass(): string {
    return this.priorityClasses[this.priority] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  }

  getPriorityLabel(): string {
    return this.priorityLabels[this.priority] || this.priority;
  }
}
