import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { Auth, User } from '../../../../services/auth';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MenubarModule, ButtonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header implements OnInit {
  items: MenuItem[] = [];
  isAuthenticated: boolean = false;
  currentUser: User | null = null;

  constructor(private auth: Auth, private router: Router) {}

  ngOnInit() {
    // Suscribirse al estado de autenticación
    this.auth.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
      this.updateMenuItems();
    });

    // Suscribirse al usuario actual
    this.auth.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.updateMenuItems();
    });

    // Inicializar los elementos del menú
    this.updateMenuItems();
  }

  updateMenuItems() {
    this.items = [
      {
        label: 'Home',
        icon: 'pi pi-home',
        routerLink: '/home'
      }
    ];

    // Agregar elementos según el estado de autenticación
    if (!this.isAuthenticated) {
      this.items.push(
        {
          label: 'Login',
          icon: 'pi pi-sign-in',
          routerLink: '/login'
        },
        {
          label: 'Register',
          icon: 'pi pi-user-plus',
          routerLink: '/register'
        }
      );
    } else if (this.currentUser) {
      this.items.push(
        {
          label: this.currentUser.name,
          icon: 'pi pi-user',
          items: [
            {
              label: 'Profile',
              icon: 'pi pi-user-edit',
              command: () => {
                // Implementar navegación al perfil cuando esté disponible
                console.log('Navigate to profile');
              }
            },
            {
              label: 'Logout',
              icon: 'pi pi-sign-out',
              command: () => {
                this.logout();
              }
            }
          ]
        }
      );
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}
