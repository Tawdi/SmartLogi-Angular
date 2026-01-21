import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface RegisterClientRequest {
  // PersonneRequestDTO fields
  lastName: string;
  firstName: string;
  email: string;
  phoneNumber: string;

  // ClientRequestDTO fields
  rue: string;
  ville: string;
  codePostal: string;

  // RegisterClientRequestDTO fields
  username: string;
  password: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ClientResponseDTO {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  rue: string;
  ville: string;
  codePostal: string;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  showPassword = signal(false);
  currentStep = signal(1);
  totalSteps = 3;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      // Step 1: Personal Information
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(30)]],

      // Step 2: Address Information
      rue: ['', [Validators.maxLength(255)]],
      ville: ['', [Validators.required, Validators.maxLength(100)]],
      codePostal: ['', [Validators.required, Validators.maxLength(20)]],

      // Step 3: Account Information
      username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(30)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    return password && confirmPassword && password.value === confirmPassword.value
      ? null : { passwordMismatch: true };
  }

  get stepFields() {
    switch (this.currentStep()) {
      case 1:
        return ['firstName', 'lastName', 'email', 'phoneNumber'];
      case 2:
        return ['rue', 'ville', 'codePostal'];
      case 3:
        return ['username', 'password', 'confirmPassword'];
      default:
        return [];
    }
  }

  isStepValid(): boolean {
    const fields = this.stepFields;
    return fields.every(field => {
      const control = this.registerForm.get(field);
      return control && control.valid;
    });
  }

  nextStep(): void {
    if (this.isStepValid() && this.currentStep() < this.totalSteps) {
      this.currentStep.set(this.currentStep() + 1);
      this.errorMessage.set('');
    } else {
      // Mark current step fields as touched to show validation errors
      this.stepFields.forEach(field => {
        this.registerForm.get(field)?.markAsTouched();
      });
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(current => !current);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const formValue = this.registerForm.value;
    const registerData: RegisterClientRequest = {
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      phoneNumber: formValue.phoneNumber,
      rue: formValue.rue,
      ville: formValue.ville,
      codePostal: formValue.codePostal,
      username: formValue.username,
      password: formValue.password
    };

    this.http.post<ApiResponse<ClientResponseDTO>>(
      `${environment.apiUrl}/clients/register`,
      registerData
    ).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.successMessage.set('Inscription réussie ! Vous pouvez maintenant vous connecter.');
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 400) {
          this.errorMessage.set('Données invalides. Vérifiez les champs du formulaire.');
        } else if (err.status === 409) {
          this.errorMessage.set('Ce nom d\'utilisateur ou email existe déjà.');
        } else if (err.status === 0) {
          this.errorMessage.set('Impossible de contacter le serveur. Vérifiez votre connexion.');
        } else {
          this.errorMessage.set('Une erreur inattendue est survenue. Réessayez.');
        }
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    if (!field || !field.errors || !field.touched) return '';

    if (field.errors['required']) return `Ce champ est obligatoire`;
    if (field.errors['email']) return `Format email invalide`;
    if (field.errors['minlength']) {
      const min = field.errors['minlength'].requiredLength;
      return `Minimum ${min} caractères`;
    }
    if (field.errors['maxlength']) {
      const max = field.errors['maxlength'].requiredLength;
      return `Maximum ${max} caractères`;
    }
    if (fieldName === 'confirmPassword' && this.registerForm.errors?.['passwordMismatch']) {
      return 'Les mots de passe ne correspondent pas';
    }

    return 'Champ invalide';
  }
}
