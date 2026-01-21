import { Component, EventEmitter, Input, Output, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductModel, ProduitColisDTO, ProductRequestDTO } from '../../../../../core/models/delivery/product.model';
import { ProductService } from '../../../../../core/services/product.service';

@Component({
  selector: 'app-product-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-manager.html',
  styleUrl: './product-manager.css'
})
export class ProductManagerComponent implements OnInit {
  @Input() products: ProduitColisDTO[] = [];
  @Output() productsChange = new EventEmitter<ProduitColisDTO[]>();

  productForm: FormGroup;
  availableProducts = signal<ProductModel[]>([]);
  selectedProducts = signal<ProduitColisDTO[]>([]);
  showProductForm = signal(false);
  showProductSelector = signal(false);
  loading = signal(false);

  private productService = inject(ProductService);

  constructor(private fb: FormBuilder) {
    this.productForm = this.createProductForm();
    this.selectedProducts.set(this.products);
  }

  ngOnInit(): void {
    this.loadAvailableProducts();
  }

  private createProductForm(): FormGroup {
    return this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      categorie: ['', [Validators.required, Validators.maxLength(50)]],
      poids: [0, [Validators.required, Validators.min(0.01), Validators.max(100)]],
      prix: [0, [Validators.required, Validators.min(0.01), Validators.max(10000)]]
    });
  }

  private loadAvailableProducts(): void {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (products) => {
        // Convert response DTOs to models
        const productModels: ProductModel[] = products.map(dto => ({
          id: dto.id,
          nom: dto.nom,
          categorie: dto.categorie,
          poids: dto.poids,
          prix: dto.prix,
          createdAt: new Date(dto.createdAt),
          updatedAt: new Date(dto.updatedAt)
        }));
        this.availableProducts.set(productModels);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading.set(false);
        // Fallback to mock data if service fails
        this.loadMockProducts();
      }
    });
  }

  private loadMockProducts(): void {
    this.availableProducts.set([
      {
        id: '1',
        nom: 'Smartphone',
        categorie: 'Électronique',
        poids: 0.2,
        prix: 299.99,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '2',
        nom: 'Livre',
        categorie: 'Média',
        poids: 0.3,
        prix: 19.99,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '3',
        nom: 'Vêtement',
        categorie: 'Textile',
        poids: 0.5,
        prix: 49.99,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  }

  addProduct(): void {
    this.showProductForm.set(true);
  }

  selectExistingProduct(): void {
    this.showProductSelector.set(true);
  }

  onCreateProduct(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;

      // Create new product using the service
      const newProductRequest: ProductRequestDTO = {
        nom: formValue.nom,
        categorie: formValue.categorie,
        poids: formValue.poids,
        prix: formValue.prix
      };

      this.productService.create(newProductRequest).subscribe({
        next: (createdProduct) => {
          // Convert DTO to model
          const newProduct: ProductModel = {
            id: createdProduct.id,
            nom: createdProduct.nom,
            categorie: createdProduct.categorie,
            poids: createdProduct.poids,
            prix: createdProduct.prix,
            createdAt: new Date(createdProduct.createdAt),
            updatedAt: new Date(createdProduct.updatedAt)
          };

          // Add to available products
          this.availableProducts.update(products => [...products, newProduct]);

          // Add to selected products with default quantity
          this.addProductToColis(newProduct, 1, formValue.prix);

          this.productForm.reset();
          this.showProductForm.set(false);
        },
        error: (error) => {
          console.error('Error creating product:', error);
          // Fallback to local creation for mock mode
          const mockProduct: ProductModel = {
            id: 'prod-' + Date.now(),
            nom: formValue.nom,
            categorie: formValue.categorie,
            poids: formValue.poids,
            prix: formValue.prix,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          this.availableProducts.update(products => [...products, mockProduct]);
          this.addProductToColis(mockProduct, 1, formValue.prix);

          this.productForm.reset();
          this.showProductForm.set(false);
        }
      });
    }
  }

  onSelectProduct(product: ProductModel): void {
    this.addProductToColis(product, 1, product.prix);
    this.showProductSelector.set(false);
  }

  private addProductToColis(product: ProductModel, quantite: number, prix: number): void {
    const produitColis: ProduitColisDTO = {
      productId: product.id,
      quantite,
      prix
    };

    const currentProducts = this.selectedProducts();
    const existingIndex = currentProducts.findIndex(p => p.productId === product.id);

    if (existingIndex >= 0) {
      // Update existing product quantity
      currentProducts[existingIndex].quantite += quantite;
      this.selectedProducts.set([...currentProducts]);
    } else {
      // Add new product
      this.selectedProducts.set([...currentProducts, produitColis]);
    }

    this.emitChange();
  }

  updateProductQuantity(productId: string, quantite: number): void {
    const products = this.selectedProducts().map(p =>
      p.productId === productId ? { ...p, quantite } : p
    );
    this.selectedProducts.set(products);
    this.emitChange();
  }

  updateProductPrice(productId: string, prix: number): void {
    const products = this.selectedProducts().map(p =>
      p.productId === productId ? { ...p, prix } : p
    );
    this.selectedProducts.set(products);
    this.emitChange();
  }

  removeProduct(productId: string): void {
    const products = this.selectedProducts().filter(p => p.productId !== productId);
    this.selectedProducts.set(products);
    this.emitChange();
  }

  getProductName(productId: string): string {
    const product = this.availableProducts().find(p => p.id === productId);
    return product?.nom || 'Produit inconnu';
  }

  getProductCategory(productId: string): string {
    const product = this.availableProducts().find(p => p.id === productId);
    return product?.categorie || '';
  }

  getTotalWeight(): number {
    return this.selectedProducts().reduce((total, product) => {
      const productData = this.availableProducts().find(p => p.id === product.productId);
      return total + (productData ? productData.poids * product.quantite : 0);
    }, 0);
  }

  getTotalValue(): number {
    return this.selectedProducts().reduce((total, product) => {
      return total + (product.prix * product.quantite);
    }, 0);
  }

  cancelProductForm(): void {
    this.productForm.reset();
    this.showProductForm.set(false);
  }

  cancelProductSelector(): void {
    this.showProductSelector.set(false);
  }

  private emitChange(): void {
    this.productsChange.emit(this.selectedProducts());
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (!field || !field.errors || !field.touched) return '';

    if (field.errors['required']) return 'Ce champ est obligatoire';
    if (field.errors['min']) return `Valeur minimum: ${field.errors['min'].min}`;
    if (field.errors['max']) return `Valeur maximum: ${field.errors['max'].max}`;
    if (field.errors['maxlength']) {
      const max = field.errors['maxlength'].requiredLength;
      return `Maximum ${max} caractères`;
    }

    return 'Champ invalide';
  }
}
