import { Component, Input, Output, EventEmitter } from '@angular/core';
import { StatusBadgeComponent } from '../status-badge/status-badge';
import { PriorityBadgeComponent } from '../priority-badge/priority-badge';
import { ColisActionsComponent } from '../colis-actions/colis-actions';
import { DecimalPipe } from '@angular/common';
import {ColisModel} from '../../../../../core/models/delivery/colis.model';
import {EmptyStateComponent} from '../empty-state/empty-state';

@Component({
  selector: 'app-colis-table',
  standalone: true,
  imports: [DecimalPipe, StatusBadgeComponent, PriorityBadgeComponent, ColisActionsComponent , EmptyStateComponent],
  templateUrl:'./colis-table.html',
  styles: ``
})
export class ColisTableComponent {
  @Input({ required: true }) colisList: ColisModel[] = [];
  @Input() loading = false;
  @Output() viewDetails = new EventEmitter<string>();
  @Output() edit = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();

  onViewDetails(id: string): void {
    this.viewDetails.emit(id);
  }

  onEdit(id: string): void {
    this.edit.emit(id);
  }

  onDelete(id: string): void {
    this.delete.emit(id);
  }
}
