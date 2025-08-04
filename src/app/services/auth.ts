import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { SupabaseService } from './supabase.service';
import { Router } from '@angular/router';

export interface User {
  id: string;
  name?: string;
  email: string;
  username?: string;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private supabaseService: SupabaseService, private router: Router) {
    // Verificar la sesión actual al iniciar
    this.loadUser();
    
    // Suscribirse a cambios en la autenticación
    this.supabaseService.supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        this.loadUser();
      } else if (event === 'SIGNED_OUT') {
        this.currentUserSubject.next(null);
        this.isAuthenticatedSubject.next(false);
      }
    });
  }
  
  private async loadUser() {
    const { data: { user } } = await this.supabaseService.supabaseClient.auth.getUser();
    
    if (user) {
      // Obtener datos adicionales del usuario desde la tabla de perfiles si es necesario
      const { data: profile } = await this.supabaseService.supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      const userData: User = {
        id: user.id,
        email: user.email!,
        name: profile?.name || user.user_metadata?.['name'],
        username: profile?.username || user.user_metadata?.['username']
      };
      
      this.currentUserSubject.next(userData);
      this.isAuthenticatedSubject.next(true);
    }
  }

  login(email: string, password: string): Observable<any> {
    return from(this.supabaseService.supabaseClient.auth.signInWithPassword({
      email,
      password
    })).pipe(
      map(response => {
        if (response.error) {
          throw new Error(response.error.message);
        }
        return response.data.user;
      }),
      tap(user => {
        // La carga del usuario se maneja en el evento onAuthStateChange
      }),
      catchError(error => {
        console.error('Error de inicio de sesión:', error);
        throw error;
      })
    );
  }

  register(userData: { name: string, email: string, username: string, password: string }): Observable<any> {
    return from(this.supabaseService.supabaseClient.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          name: userData.name,
          username: userData.username
        }
      }
    })).pipe(
      map(response => {
        if (response.error) {
          throw new Error(response.error.message);
        }
        
        // Si el registro es exitoso, crear un perfil en la tabla profiles
        if (response.data.user) {
          this.createProfile({
            id: response.data.user.id,
            name: userData.name,
            username: userData.username,
            email: userData.email
          });
        }
        
        return response.data.user;
      }),
      catchError(error => {
        console.error('Error de registro:', error);
        throw error;
      })
    );
  }
  
  private async createProfile(profile: User) {
    try {
      const { error } = await this.supabaseService.supabaseClient
        .from('profiles')
        .insert([{
          id: profile.id,
          name: profile.name,
          username: profile.username,
          email: profile.email,
          created_at: new Date().toISOString()
        }]);
        
      if (error) throw error;
    } catch (error) {
      console.error('Error al crear perfil:', error);
    }
  }

  logout(): Observable<any> {
    return from(this.supabaseService.supabaseClient.auth.signOut()).pipe(
      tap(() => {
        this.currentUserSubject.next(null);
        this.isAuthenticatedSubject.next(false);
        this.router.navigate(['/login']);
      }),
      catchError(error => {
        console.error('Error al cerrar sesión:', error);
        throw error;
      })
    );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }
}
