import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColisModel, ColisStatus, Priorite } from '../../../../../core/models/delivery/colis.model';

@Component({
  selector: 'app-colis-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './colis-details-modal.html',
  styleUrl: './colis-details-modal.css'
})
export class ColisDetailsModalComponent {
  @Input() colis?: ColisModel;
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();

  closeModal(): void {
    this.close.emit();
  }

  editColis(): void {
    if (this.colis) {
      this.edit.emit(this.colis.id);
    }
  }

  deleteColis(): void {
    if (this.colis) {
      this.delete.emit(this.colis.id);
    }
  }

  getStatusLabel(status: ColisStatus): string {
    switch (status) {
      case ColisStatus.CREATED: return 'Créé';
      case ColisStatus.COLLECTED: return 'Collecté';
      case ColisStatus.IN_STOCK: return 'En stock';
      case ColisStatus.IN_TRANSIT: return 'En transit';
      case ColisStatus.DELIVERED: return 'Livré';
      default: return status;
    }
  }

  getStatusColor(status: ColisStatus): string {
    switch (status) {
      case ColisStatus.CREATED: return 'bg-gray-100 text-gray-800';
      case ColisStatus.COLLECTED: return 'bg-blue-100 text-blue-800';
      case ColisStatus.IN_STOCK: return 'bg-yellow-100 text-yellow-800';
      case ColisStatus.IN_TRANSIT: return 'bg-indigo-100 text-indigo-800';
      case ColisStatus.DELIVERED: return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getPrioriteLabel(priorite: Priorite): string {
    switch (priorite) {
      case Priorite.LOW: return 'Faible';
      case Priorite.MEDIUM: return 'Moyen';
      case Priorite.HIGH: return 'Élevé';
      case Priorite.URGENT: return 'Urgent';
      default: return priorite;
    }
  }

  getPrioriteColor(priorite: Priorite): string {
    switch (priorite) {
      case Priorite.LOW: return 'bg-gray-100 text-gray-700';
      case Priorite.MEDIUM: return 'bg-blue-100 text-blue-700';
      case Priorite.HIGH: return 'bg-orange-100 text-orange-700';
      case Priorite.URGENT: return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  protected readonly Date = Date;
}
