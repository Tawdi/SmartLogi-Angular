import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ColisModel, ColisStatus, Priorite } from '../../../../../core/models/delivery/colis.model';
import { ColisRequestDTO } from '../../../../../core/models/delivery/colis-request.dto';
import { ClientModel } from '../../../../../core/models/master/client.model';
import { RecipientModel } from '../../../../../core/models/master/recipient.model';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { ProduitColisDTO } from '../../../../../core/models/delivery/product.model';
import { ProductManagerComponent } from '../product-manager/product-manager';
import {
  ClientService,
  RecipientService,
  ZoneService
} from '../../../../../core/services';

@Component({
  selector: 'app-colis-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProductManagerComponent],
  templateUrl: './colis-form.html',
  styleUrl: './colis-form.css'
})
export class ColisFormComponent implements OnInit {
  @Input() colis?: ColisModel;
  @Input() isEdit = false;
  @Output() save = new EventEmitter<ColisRequestDTO>();
  @Output() cancel = new EventEmitter<void>();

  colisForm: FormGroup;
  loading = signal(false);
  selectedProducts = signal<ProduitColisDTO[]>([]);

  // Options for dropdowns
  prioriteOptions = Object.values(Priorite);
  clients = signal<ClientModel[]>([]);
  recipients = signal<RecipientModel[]>([]);
  zones = signal<ZoneModel[]>([]);

  // Services
  private clientService = inject(ClientService);
  private recipientService = inject(RecipientService);
  private zoneService = inject(ZoneService);

  private fb = inject(FormBuilder);

  constructor() {
    this.colisForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadFormData();
    if (this.colis && this.isEdit) {
      this.populateForm(this.colis);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      reference: ['', [Validators.required, Validators.maxLength(50)]],
      poids: [0, [Validators.required, Validators.min(0.01), Validators.max(1000)]],
      description: ['', [Validators.maxLength(255)]],
      priorite: [Priorite.MEDIUM, [Validators.required]],
      expediteurId: ['', [Validators.required]],
      destinataireId: ['', [Validators.required]],
      zoneId: ['', [Validators.required]],
      // Address fields (flat structure to match DTO)
      ville: ['', [Validators.required, Validators.maxLength(100)]],
      rue: ['', [Validators.maxLength(255)]],
      codePostal: ['', [Validators.required, Validators.maxLength(20)]]
    });
  }

  private loadFormData(): void {
    // Load clients from service
    this.clientService.getAll().subscribe({
      next: (clients) => {
        this.clients.set(clients);
      },
      error: (error) => {
        console.error('Error loading clients:', error);
        // Fallback to empty array
        this.clients.set([]);
      }
    });

    // Load recipients from service
    this.recipientService.getAll().subscribe({
      next: (recipients) => {
        this.recipients.set(recipients);
      },
      error: (error) => {
        console.error('Error loading recipients:', error);
        // Fallback to empty array
        this.recipients.set([]);
      }
    });

    // Load zones from service
    this.zoneService.getAll().subscribe({
      next: (zones) => {
        this.zones.set(zones);
      },
      error: (error) => {
        console.error('Error loading zones:', error);
        // Fallback to empty array
        this.zones.set([]);
      }
    });
  }

  private populateForm(colis: ColisModel): void {
    this.colisForm.patchValue({
      reference: colis.reference,
      poids: colis.poids,
      description: colis.description,
      priorite: colis.priorite,
      expediteurId: colis.expediteur.id,
      destinataireId: colis.destinataire.id,
      zoneId: colis.zone.id,
      ville: colis.adresseLivraison.ville,
      rue: colis.adresseLivraison.rue,
      codePostal: colis.adresseLivraison.codePostal
    });

    // Set products if they exist
    if (colis.products) {
      this.selectedProducts.set(colis.products.map(product => ({
        productId: product.id,
        quantite: 1, // Default quantity, adjust as needed
        prix: product.prix
      })));
    }
  }

  onSubmit(): void {
    if (this.colisForm.valid) {
      this.loading.set(true);

      const formValue = this.colisForm.value;

      const colisData: ColisRequestDTO = {
        reference: formValue.reference,
        poids: formValue.poids,
        description: formValue.description,
        priorite: formValue.priorite,
        expediteurId: formValue.expediteurId,
        destinataireId: formValue.destinataireId,
        zoneId: formValue.zoneId,
        ville: formValue.ville,
        rue: formValue.rue,
        codePostal: formValue.codePostal,
        productList: this.selectedProducts()
      };

      // Emit the data to parent component for actual API call
      this.save.emit(colisData);
    } else {
      this.markFormGroupTouched(this.colisForm);
    }
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  onProductsChange(products: ProduitColisDTO[]): void {
    this.selectedProducts.set(products);
    // Update total weight in form if needed
    const totalWeight = this.calculateTotalWeight(products);
    this.colisForm.patchValue({ poids: totalWeight });
  }

  private calculateTotalWeight(products: ProduitColisDTO[]): number {
    // This would need to fetch product weights from the product service
    // For now, return the current form value or a calculated value
    return this.colisForm.get('poids')?.value || 0;
  }

  onCancel(): void {
    this.cancel.emit();
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.colisForm.get(fieldName);
    if (!field || !field.errors || !field.touched) return '';

    if (field.errors['required']) return 'Ce champ est obligatoire';
    if (field.errors['email']) return 'Format email invalide';
    if (field.errors['min']) return `Valeur minimum: ${field.errors['min'].min}`;
    if (field.errors['max']) return `Valeur maximum: ${field.errors['max'].max}`;
    if (field.errors['maxlength']) {
      const max = field.errors['maxlength'].requiredLength;
      return `Maximum ${max} caractères`;
    }

    return 'Champ invalide';
  }

  getPrioriteLabel(priorite: string): string {
    switch (priorite) {
      case 'LOW': return 'Faible';
      case 'MEDIUM': return 'Moyen';
      case 'HIGH': return 'Élevé';
      case 'URGENT': return 'Urgent';
      default: return priorite;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'CREATED': return 'Créé';
      case 'COLLECTED': return 'Collecté';
      case 'IN_STOCK': return 'En stock';
      case 'IN_TRANSIT': return 'En transit';
      case 'DELIVERED': return 'Livré';
      default: return status;
    }
  }
}
