import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { UiInputComponent, UiButtonComponent } from '../../../../../shared/ui-components';

export interface ZoneFilters {
  searchTerm: string;
}

@Component({
  selector: 'app-zone-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiInputComponent, UiButtonComponent],
  templateUrl: './zone-filters.html',
  styleUrl: './zone-filters.css'
})
export class ZoneFiltersComponent implements OnInit {
  @Input() filters: ZoneFilters = { searchTerm: '' };
  @Input() loading = false;

  @Output() filtersApplied = new EventEmitter<ZoneFilters>();
  @Output() filtersReset = new EventEmitter<void>();

  filtersForm: FormGroup;
  private fb = inject(FormBuilder);

  constructor() {
    this.filtersForm = this.createForm();
  }

  ngOnInit(): void {
    this.filtersForm.patchValue(this.filters);

    // Subscribe to form changes for real-time filtering
    this.filtersForm.valueChanges.subscribe(values => {
      this.filtersApplied.emit(values);
    });
  }

  private createForm(): FormGroup {
    return this.fb.group({
      searchTerm: ['']
    });
  }

  onReset(): void {
    this.filtersForm.reset({
      searchTerm: ''
    });
    this.filtersReset.emit();
  }
}
