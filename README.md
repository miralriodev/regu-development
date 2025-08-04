# Landing Page con Angular y Supabase

Este proyecto es una landing page desarrollada con Angular y Supabase para la autenticación de usuarios. Fue generado con [Angular CLI](https://github.com/angular/angular-cli) versión 20.1.1.

## Configuración de Supabase

1. Crea una cuenta en [Supabase](https://supabase.com/) si aún no tienes una.
2. Crea un nuevo proyecto en Supabase.
3. Una vez creado el proyecto, ve a la sección "Settings" > "API" y copia la URL del proyecto y la clave anónima (anon key).
4. Abre el archivo `src/environments/environment.ts` y reemplaza los valores de `supabaseUrl` y `supabaseKey` con los valores que copiaste.

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'TU_URL_DE_SUPABASE',
  supabaseKey: 'TU_CLAVE_ANONIMA_DE_SUPABASE'
};
```

## Configuración de la base de datos

1. En el panel de Supabase, ve a la sección "SQL Editor".
2. Ejecuta el siguiente script SQL para crear la tabla de perfiles:

```sql
-- Crear tabla de perfiles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  name TEXT,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  PRIMARY KEY (id)
);

-- Crear políticas de seguridad para la tabla de perfiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Crear política para permitir a los usuarios leer cualquier perfil
CREATE POLICY "Cualquiera puede ver los perfiles" ON profiles
  FOR SELECT USING (true);

-- Crear política para permitir a los usuarios actualizar su propio perfil
CREATE POLICY "Los usuarios pueden actualizar su propio perfil" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Crear política para permitir a los usuarios insertar su propio perfil
CREATE POLICY "Los usuarios pueden insertar su propio perfil" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
```

## Servidor de desarrollo

Para iniciar un servidor de desarrollo local, ejecuta:

```bash
ng serve
```

Una vez que el servidor esté en funcionamiento, abre tu navegador y navega a `http://localhost:4200/`. La aplicación se recargará automáticamente cada vez que modifiques cualquiera de los archivos fuente.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Funcionalidades implementadas

- Registro de usuarios
- Inicio de sesión
- Cierre de sesión
- Página de inicio con características del producto

## Estructura del proyecto

- `src/app/services/auth.ts`: Servicio de autenticación que utiliza Supabase
- `src/app/services/supabase.service.ts`: Servicio para la conexión con Supabase
- `src/app/views/login`: Componente de inicio de sesión
- `src/app/views/register`: Componente de registro
- `src/app/views/home`: Componente de la página de inicio

## Recursos adicionales

Para obtener más información sobre el uso de Angular CLI, incluidas referencias detalladas de comandos, visita la página [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).
