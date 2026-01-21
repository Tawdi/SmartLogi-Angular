import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { UiInputComponent, UiButtonComponent } from '../../../../../shared/ui-components';

export interface ClientFilters {
  searchTerm: string;
  email: string;
  ville: string;
  codePostal: string;
}

@Component({
  selector: 'app-client-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiInputComponent, UiButtonComponent],
  template: `
    <!-- Filters Card -->
    <div class="bg-white dark:bg-card border border-gray-200 dark:border-border rounded-lg shadow-sm p-6 mb-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
          <i class="fas fa-filter mr-2 text-primary"></i>
          Filtres
        </h2>
      </div>

      <form [formGroup]="filtersForm" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <!-- Search Input -->
          <div>
            <ui-input
              label="Rechercher"
              placeholder="Nom, prénom..."
              leftIcon="fas fa-search"
              formControlName="searchTerm"
            ></ui-input>
          </div>

          <!-- Email Filter -->
          <div>
            <ui-input
              label="Email"
              placeholder="client@email.com"
              leftIcon="fas fa-envelope"
              formControlName="email"
            ></ui-input>
          </div>

          <!-- Ville Filter -->
          <div>
            <ui-input
              label="Ville"
              placeholder="Paris, Lyon..."
              leftIcon="fas fa-city"
              formControlName="ville"
            ></ui-input>
          </div>

          <!-- Actions Column -->
          <div>
            <ui-button
              variant="secondary"
              icon="fas fa-undo"
              (clicked)="onReset()"
              [disabled]="loading"
            >
              Réinitialiser
            </ui-button>
          </div>
        </div>
      </form>
    </div>
  `,
  styleUrl: './client-filters.component.css'
})
export class ClientFiltersComponent implements OnInit {
  @Input() filters: ClientFilters = { searchTerm: '', email: '', ville: '', codePostal: '' };
  @Input() loading = false;

  @Output() filtersApplied = new EventEmitter<ClientFilters>();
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
      searchTerm: [''],
      email: [''],
      ville: [''],
      codePostal: ['']
    });
  }

  onReset(): void {
    this.filtersForm.reset({
      searchTerm: '',
      email: '',
      ville: '',
      codePostal: ''
    });
    this.filtersReset.emit();
  }
}
