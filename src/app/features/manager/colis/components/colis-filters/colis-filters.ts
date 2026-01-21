import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import {ColisStatus, Priorite} from '../../../../../core/models/delivery/colis.model';

@Component({
  selector: 'app-colis-filters',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl:'./colis-filters.html',
  styles: ``
})
export class ColisFiltersComponent {
  @Input({ required: true }) filterForm!: FormGroup;
  @Input() loading = false;
  @Output() filtersApplied = new EventEmitter<void>();
  @Output() filtersReset = new EventEmitter<void>();

  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: ColisStatus.CREATED, label: 'Créé' },
    { value: ColisStatus.COLLECTED, label: 'Collecté' },
    { value: ColisStatus.IN_STOCK, label: 'En stock' },
    { value: ColisStatus.IN_TRANSIT, label: 'En transit' },
    { value: ColisStatus.DELIVERED, label: 'Livré' }
  ];

  priorityOptions = [
    { value: '', label: 'Toutes les priorités' },
    { value: Priorite.LOW, label: 'Basse' },
    { value: Priorite.MEDIUM, label: 'Moyenne' },
    { value: Priorite.HIGH, label: 'Haute' },
    { value: Priorite.URGENT, label: 'Urgente' }
  ];

  applyFilters(): void {
    this.filtersApplied.emit();
  }

  resetFilters(): void {
    this.filtersReset.emit();
  }
}
