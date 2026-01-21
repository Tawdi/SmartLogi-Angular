import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { UiModalComponent, UiInputComponent, UiButtonComponent } from '../../../../../shared/ui-components';

export interface ZoneFormData {
  name: string;
  codePostal: string;
}

@Component({
  selector: 'app-zone-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UiModalComponent, UiInputComponent, UiButtonComponent],
  templateUrl: './zone-form.html',
  styleUrl: './zone-form.css'
})
export class ZoneFormComponent implements OnInit {
  @Input() zone?: ZoneModel;
  @Input() isEdit = false;
  @Output() save = new EventEmitter<ZoneFormData>();
  @Output() cancel = new EventEmitter<void>();

  zoneForm: FormGroup;
  loading = signal(false);

  private fb = inject(FormBuilder);

  constructor() {
    this.zoneForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.zone && this.isEdit) {
      this.populateForm(this.zone);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      codePostal: ['', [Validators.required, Validators.pattern(/^[0-9]{4,10}$/)]]
    });
  }

  private populateForm(zone: ZoneModel): void {
    this.zoneForm.patchValue({
      name: zone.name,
      codePostal: zone.codePostal
    });
  }

  onSubmit(): void {
    if (this.zoneForm.valid) {
      this.loading.set(true);
      const formData: ZoneFormData = this.zoneForm.value;
      this.save.emit(formData);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Getters for form controls
  get nameControl() { return this.zoneForm.get('name'); }
  get codePostalControl() { return this.zoneForm.get('codePostal'); }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  getNameError(): string {
    const control = this.nameControl;
    if (control?.errors?.['required']) return 'Le nom est obligatoire';
    if (control?.errors?.['maxlength']) return 'Maximum 100 caractères';
    return '';
  }

  getCodePostalError(): string {
    const control = this.codePostalControl;
    if (control?.errors?.['required']) return 'Le code postal est obligatoire';
    if (control?.errors?.['pattern']) return 'Format invalide (4-10 chiffres)';
    return '';
  }
}
