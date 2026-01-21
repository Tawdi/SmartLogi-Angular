import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ZoneModel } from '../../../../../core/models/master/zone.model';

export interface DriverFilters {
  searchTerm: string;
  zoneId: string;
  email: string;
}

@Component({
  selector: 'app-driver-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './driver-filters.component.html',
  styleUrl: './driver-filters.component.css'
})
export class DriverFiltersComponent implements OnInit {
  @Input() availableZones: ZoneModel[] = [];
  @Input() loading = false;

  @Output() filtersApplied = new EventEmitter<DriverFilters>();
  @Output() filtersReset = new EventEmitter<void>();

  filterForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.filterForm = this.fb.group({
      searchTerm: [''],
      zoneId: [''],
      email: ['']
    });
  }

  applyFilters(): void {
    const filters: DriverFilters = {
      searchTerm: this.filterForm.get('searchTerm')?.value || '',
      zoneId: this.filterForm.get('zoneId')?.value || '',
      email: this.filterForm.get('email')?.value || ''
    };
    this.filtersApplied.emit(filters);
  }

  resetFilters(): void {
    this.filterForm.reset();
    this.filtersReset.emit();
  }
}
