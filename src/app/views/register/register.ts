import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CheckboxModule,
    MessageModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  name: string = '';
  email: string = '';
  username: string = '';
  password: string = '';
  confirmPassword: string = '';
  acceptTerms: boolean = false;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private auth: Auth, private router: Router) {}

  onSubmit() {
    // Validación básica
    if (!this.name || !this.email || !this.username || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Por favor, complete todos los campos';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    if (!this.acceptTerms) {
      this.errorMessage = 'Debe aceptar los términos y condiciones';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.auth.register({
      name: this.name,
      email: this.email,
      username: this.username,
      password: this.password
    }).subscribe({
      next: (user) => {
        console.log('Usuario registrado:', user);
        this.loading = false;
        // Redirigir al usuario a la página de inicio
        this.router.navigate(['/home']);
      },
      error: (error) => {
        console.error('Error de registro:', error);
        this.errorMessage = 'Error al registrar el usuario. Por favor, inténtelo de nuevo.';
        this.loading = false;
      }
    });
  }
}
