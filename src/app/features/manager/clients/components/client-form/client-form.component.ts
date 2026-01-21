import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClientModel } from '../../../../../core/models/master/client.model';
import { UiModalComponent, UiInputComponent, UiButtonComponent } from '../../../../../shared/ui-components';

export interface ClientFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  ville: string;
  rue: string;
  codePostal: string;
}

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiModalComponent, UiInputComponent, UiButtonComponent],
  template: `
    <ui-modal
      [visible]="true"
      [title]="isEdit ? 'Modifier le Client' : 'Nouveau Client'"
      size="xl"
      (closed)="onCancel()"
    >
      <form [formGroup]="clientForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Personal Information -->
        <div class="bg-gray-50 dark:bg-card-foreground/30 p-4 rounded-lg">
          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i class="fas fa-user mr-2 text-primary"></i>
            Informations Personnelles
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>

        <!-- Contact Information -->
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i class="fas fa-address-book mr-2 text-blue-600"></i>
            Coordonnées
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>
        </div>

        <!-- Address Information -->
        <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i class="fas fa-map-marker-alt mr-2 text-green-600"></i>
            Adresse
          </h3>
          <div class="space-y-4">
            <ui-input
              label="Rue"
              placeholder="Ex: 123 Rue de la Paix"
              formControlName="rue"
              [required]="true"
              [error]="rueControl?.invalid && rueControl?.touched ? getRueError() : undefined"
            ></ui-input>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ui-input
                label="Ville"
                placeholder="Ex: Paris"
                formControlName="ville"
                [required]="true"
                [error]="villeControl?.invalid && villeControl?.touched ? getVilleError() : undefined"
              ></ui-input>

              <ui-input
                label="Code Postal"
                placeholder="Ex: 75001"
                formControlName="codePostal"
                [required]="true"
                [error]="codePostalControl?.invalid && codePostalControl?.touched ? getCodePostalError() : undefined"
              ></ui-input>
            </div>
          </div>
        </div>
      </form>

      <div slot="footer" class="flex gap-3 pt-3">
        <ui-button variant="secondary" (clicked)="onCancel()">
          Annuler
        </ui-button>
        <ui-button
          variant="primary"
          [loading]="loading()"
          [disabled]="clientForm.invalid"
          (clicked)="onSubmit()"
        >
          {{ isEdit ? 'Modifier' : 'Créer' }}
        </ui-button>
      </div>
    </ui-modal>
  `
})
export class ClientFormComponent implements OnInit {
  @Input() client?: ClientModel;
  @Input() isEdit = false;
  @Output() save = new EventEmitter<ClientFormData>();
  @Output() cancel = new EventEmitter<void>();

  clientForm: FormGroup;
  loading = signal(false);

  private fb = inject(FormBuilder);

  constructor() {
    this.clientForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.client && this.isEdit) {
      this.populateForm(this.client);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s-()]{8,20}$/)]],
      ville: ['', [Validators.required, Validators.maxLength(100)]],
      rue: ['', [Validators.required, Validators.maxLength(200)]],
      codePostal: ['', [Validators.required, Validators.pattern(/^[0-9]{4,10}$/)]]
    });
  }

  private populateForm(client: ClientModel): void {
    this.clientForm.patchValue({
      firstName: client.firstName,
      lastName: client.lastName,
      email: client.email,
      phoneNumber: client.phoneNumber,
      ville: client.ville,
      rue: client.rue,
      codePostal: client.codePostal
    });
  }

  onSubmit(): void {
    if (this.clientForm.valid) {
      this.loading.set(true);
      const formData: ClientFormData = this.clientForm.value;
      this.save.emit(formData);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  // Getters for form controls
  get firstNameControl() { return this.clientForm.get('firstName'); }
  get lastNameControl() { return this.clientForm.get('lastName'); }
  get emailControl() { return this.clientForm.get('email'); }
  get phoneNumberControl() { return this.clientForm.get('phoneNumber'); }
  get villeControl() { return this.clientForm.get('ville'); }
  get rueControl() { return this.clientForm.get('rue'); }
  get codePostalControl() { return this.clientForm.get('codePostal'); }

  // Error message methods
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

  getVilleError(): string {
    const control = this.villeControl;
    if (control?.errors?.['required']) return 'La ville est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 100 caractères';
    return '';
  }

  getRueError(): string {
    const control = this.rueControl;
    if (control?.errors?.['required']) return 'La rue est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 200 caractères';
    return '';
  }

  getCodePostalError(): string {
    const control = this.codePostalControl;
    if (control?.errors?.['required']) return 'Le code postal est obligatoire';
    if (control?.errors?.['pattern']) return 'Format invalide (4-10 chiffres)';
    return '';
  }
}
