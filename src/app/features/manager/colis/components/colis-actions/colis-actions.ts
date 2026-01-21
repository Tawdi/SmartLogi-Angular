import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-colis-actions',
  standalone: true,
  imports: [CommonModule],
  templateUrl:'./colis-actions.html',
  styleUrl: './colis-actions.css'
})
export class ColisActionsComponent {
  @Input({ required: true }) colisId!: string;
  @Output() viewDetails = new EventEmitter<string>();
  @Output() edit = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();

  showDeleteConfirm = signal(false);

  onViewDetails(): void {
    this.viewDetails.emit(this.colisId);
  }

  onEdit(): void {
    this.edit.emit(this.colisId);
  }

  onDelete(): void {
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    this.delete.emit(this.colisId);
    this.showDeleteConfirm.set(false);
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }
}
