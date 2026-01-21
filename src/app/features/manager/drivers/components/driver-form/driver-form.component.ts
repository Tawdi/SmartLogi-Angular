import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DriverModel } from '../../../../../core/models/master/driver.model';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { UiModalComponent, UiInputComponent, UiButtonComponent } from '../../../../../shared/ui-components';

export interface DriverFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  vehicule: string;
  zoneAssigneeId?: string;
}

@Component({
  selector: 'app-driver-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiModalComponent, UiInputComponent, UiButtonComponent],
  template: `
    <ui-modal
      [visible]="true"
      [title]="isEdit ? 'Modifier le Chauffeur' : 'Nouveau Chauffeur'"
      size="lg"
      (closed)="onCancel()"
    >
      <form [formGroup]="driverForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ui-input
            label="Prénom"
            placeholder="Entrez le prénom"
            formControlName="firstName"
            [required]="true"
            [error]="firstNameControl?.invalid && firstNameControl?.touched ? getFirstNameError() : undefined"
          ></ui-input>

          <ui-input
            label="Nom"
            placeholder="Entrez le nom"
            formControlName="lastName"
            [required]="true"
            [error]="lastNameControl?.invalid && lastNameControl?.touched ? getLastNameError() : undefined"
          ></ui-input>
        </div>

        <ui-input
          label="Email"
          type="email"
          placeholder="exemple@email.com"
          formControlName="email"
          [required]="true"
          [error]="emailControl?.invalid && emailControl?.touched ? getEmailError() : undefined"
        ></ui-input>

        <ui-input
          label="Téléphone"
          type="tel"
          placeholder="Ex: +33 1 23 45 67 89"
          formControlName="phoneNumber"
          [required]="true"
          [error]="phoneNumberControl?.invalid && phoneNumberControl?.touched ? getPhoneNumberError() : undefined"
        ></ui-input>

        <ui-input
          label="Véhicule"
          placeholder="Ex: Renault Master"
          formControlName="vehicule"
          [required]="true"
          [error]="vehiculeControl?.invalid && vehiculeControl?.touched ? getVehiculeError() : undefined"
        ></ui-input>

        <div *ngIf="isEdit" class="form-group">
          <label for="zoneAssigneeId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Zone Assignée
          </label>
          <select
            id="zoneAssigneeId"
            formControlName="zoneAssigneeId"
            class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-2.5 text-sm text-gray-900 dark:text-gray-100 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Aucune zone assignée</option>
            <option *ngFor="let zone of availableZones" [value]="zone.id">
              {{ zone.name }} ({{ zone.codePostal }})
            </option>
          </select>
        </div>
      </form>

      <div  class="flex gap-3 pt-3">
        <ui-button variant="secondary" (clicked)="onCancel()">
          Annuler
        </ui-button>
        <ui-button
          variant="primary"
          [loading]="loading()"
          [disabled]="driverForm.invalid"
          (clicked)="onSubmit()"
        >
          {{ isEdit ? 'Modifier' : 'Créer' }}
        </ui-button>
      </div>
    </ui-modal>
  `
})
export class DriverFormComponent implements OnInit {
  @Input() driver?: DriverModel;
  @Input() isEdit = false;
  @Input() availableZones: ZoneModel[] = [];
  @Output() save = new EventEmitter<DriverFormData>();
  @Output() cancel = new EventEmitter<void>();

  driverForm: FormGroup;
  loading = signal(false);

  private fb = inject(FormBuilder);

  constructor() {
    this.driverForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.driver && this.isEdit) {
      this.populateForm(this.driver);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s-()]{8,20}$/)]],
      vehicule: ['', [Validators.required, Validators.maxLength(100)]],
      zoneAssigneeId: ['']
    });
  }

  private populateForm(driver: DriverModel): void {
    this.driverForm.patchValue({
      firstName: driver.firstName,
      lastName: driver.lastName,
      email: driver.email,
      phoneNumber: driver.phoneNumber,
      vehicule: driver.vehicule || '',
      zoneAssigneeId: driver.zoneAssigneeId || ''
    });
  }

  onSubmit(): void {
    if (this.driverForm.valid) {
      this.loading.set(true);
      const formData: DriverFormData = this.driverForm.value;
      this.save.emit(formData);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Getters for form controls
  get firstNameControl() { return this.driverForm.get('firstName'); }
  get lastNameControl() { return this.driverForm.get('lastName'); }
  get emailControl() { return this.driverForm.get('email'); }
  get phoneNumberControl() { return this.driverForm.get('phoneNumber'); }
  get vehiculeControl() { return this.driverForm.get('vehicule'); }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  getFirstNameError(): string {
    const control = this.firstNameControl;
    if (control?.errors?.['required']) return 'Le prénom est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 50 caractères';
    return '';
  }

  getLastNameError(): string {
    const control = this.lastNameControl;
    if (control?.errors?.['required']) return 'Le nom est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 50 caractères';
    return '';
  }

  getEmailError(): string {
    const control = this.emailControl;
    if (control?.errors?.['required']) return 'L\'email est obligatoire';
    if (control?.errors?.['email']) return 'Format d\'email invalide';
    if (control?.errors?.['maxlength']) return 'Maximum 100 caractères';
    return '';
  }

  getPhoneNumberError(): string {
    const control = this.phoneNumberControl;
    if (control?.errors?.['required']) return 'Le téléphone est obligatoire';
    if (control?.errors?.['pattern']) return 'Format de téléphone invalide';
    return '';
  }

  getVehiculeError(): string {
    const control = this.vehiculeControl;
    if (control?.errors?.['required']) return 'Le véhicule est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 100 caractères';
    return '';
  }
}
