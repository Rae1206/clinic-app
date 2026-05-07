# 🏥 Clinica App - Angular 21

Aplicación frontend de gestión clínica desarrollada en Angular 21 que consume la API REST de clinica.

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Creación del Proyecto](#creación-del-proyecto)
3. [Configuración Inicial](#configuración-inicial)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Modelos de Datos](#modelos-de-datos)
6. [Servicios HTTP](#servicios-http)
7. [Componentes](#componentes)
8. [Ruteo](#ruteo)
9. [Lógica de Negocio](#lógica-de-negocio)
10. [Ejecutar la Aplicación](#ejecutar-la-aplicación)
11. [API Endpoints](#api-endpoints)

---

## 🔧 Requisitos Previos

- **Node.js** (versión LTS recomendada, aunque funciona con v25+)
- **npm** (incluido con Node.js)
- **Angular CLI** (se instala automáticamente con npx)

Verificar instalación:
```bash
node --version
npm --version
```

---

## 🚀 Creación del Proyecto

### Paso 1: Crear nuevo proyecto Angular

```bash
npx @angular/cli@latest new clinic-app --routing --style=css --skip-git --package-manager=npm
```

**Opciones utilizadas:**
- `--routing`: Habilita el sistema de rutas
- `--style=css`: Usa CSS para estilos
- `--skip-git`: Omite inicialización de git
- `--package-manager=npm`: Usa npm como gestor de paquetes

### Paso 2: Acceder al proyecto

```bash
cd clinic-app
```

---

## ⚙️ Configuración Inicial

### Paso 3: Habilitar HttpClient

Editar `src/app/app.config.ts` para proveer HttpClient:

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient()  // ← Agregar esta línea
  ]
};
```

**¿Por qué?** HttpClient es el servicio de Angular para realizar peticiones HTTP. Debe proveerse a nivel de aplicación para estar disponible en todos los servicios.

---

## 📁 Estructura del Proyecto

```
src/app/
├── models/                    # Interfaces de datos
│   ├── patient.model.ts
│   └── doctor.model.ts
├── services/                  # Servicios HTTP
│   ├── patient.service.ts
│   └── doctor.service.ts
├── components/                # Componentes UI
│   ├── patient-list/
│   ├── patient-form/
│   ├── doctor-list/
│   └── doctor-form/
├── app.ts                     # Componente raíz
├── app.html                   # Template raíz
├── app.css                    # Estilos raíz
├── app.config.ts              # Configuración
└── app.routes.ts              # Rutas
```

**Organización recomendada:**
- `models/`: Define la forma de los datos (interfaces TypeScript)
- `services/`: Encapsulan la comunicación con la API
- `components/`: UI reutilizable, cada uno con su propio .ts, .html y .css

---

## 📝 Modelos de Datos

### Paso 4: Crear interfaces

**Campos reales de la API** (verificados consumiendo los endpoints):

**Patient (`src/app/models/patient.model.ts`):**
```typescript
export interface Patient {
  id: string;
  name: string;
  avatar: string;   // URL de imagen
  age: number | string;
  phone: string;
}
```

**Doctor (`src/app/models/doctor.model.ts`):**
```typescript
export interface Doctor {
  id: string;
  name: string;
  lastName: string;
  gender: string;
  address: string;
}
```

> **Nota importante:** No incluir `createdAt` ni otros campos de auditoría en los modelos del frontend. La API los devuelve pero no son necesarios para el CRUD.

**¿Por qué interfaces?**
- Tipado fuerte: TypeScript detecta errores en tiempo de compilación
- Autocompletado en IDEs
- Documentación viva del código

---

## 🌐 Servicios HTTP

### Paso 5: Crear servicios para consumir la API

**PatientService (`src/app/services/patient.service.ts`):**

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient } from '../models/patient.model';

@Injectable({
  providedIn: 'root'  // Singleton disponible en toda la app
})
export class PatientService {
  private readonly apiUrl = 'https://69fac43888a7af0ecca7bd80.mockapi.io/clinic-api/v1/patients';

  constructor(private http: HttpClient) {}

  // READ all
  getAll(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl);
  }

  // READ one
  getById(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  // CREATE
  create(patient: Omit<Patient, 'id'>): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient);
  }

  // UPDATE
  update(id: string, patient: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient);
  }

  // DELETE
  delete(id: string): Observable<Patient> {
    return this.http.delete<Patient>(`${this.apiUrl}/${id}`);
  }
}
```

**Patrón CRUD completo:**
- `GET /patients` → `getAll()` - Lista todos
- `GET /patients/:id` → `getById(id)` - Obtiene uno
- `POST /patients` → `create(data)` - Crea nuevo
- `PUT /patients/:id` → `update(id, data)` - Actualiza
- `DELETE /patients/:id` → `delete(id)` - Elimina

**¿Por qué Observable?**
- Angular usa RxJS para manejar operaciones asíncronas
- Los Observables permiten suscribirse a los resultados
- Facilitan el manejo de errores y carga

---

## 🎨 Componentes

### Paso 6: Crear componentes standalone

Angular 21 usa **componentes standalone** (no requieren NgModule).

**Lista de Pacientes (`patient-list.component.ts`):**

```typescript
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink],  // Dependencias directas
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {
  // Signals para estado reactivo (Angular 21+)
  patients = signal<Patient[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private patientService: PatientService) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.patientService.getAll().subscribe({
      next: (data) => {
        this.patients.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar pacientes: ' + err.message);
        this.loading.set(false);
      }
    });
  }

  deletePatient(id: string): void {
    if (!confirm('¿Estás seguro de eliminar este paciente?')) return;
    
    this.patientService.delete(id).subscribe({
      next: () => {
        // Actualizar la lista localmente sin recargar
        this.patients.update(list => list.filter(p => p.id !== id));
      },
      error: (err) => {
        this.error.set('Error al eliminar: ' + err.message);
      }
    });
  }
}
```

**Características modernas usadas:**
- **Signals**: `signal()` para estado reactivo (mejor que ngOnChanges)
- **Standalone**: `standalone: true`, sin necesidad de módulos
- **Control flow**: `@if`, `@for` en templates (nueva sintaxis Angular 17+)
- **Inyección de dependencias**: Constructor con servicios

---

## 🧭 Ruteo

### Paso 7: Configurar rutas

**`src/app/app.routes.ts`:**

```typescript
import { Routes } from '@angular/router';
import { PatientListComponent } from './components/patient-list/patient-list.component';
import { PatientFormComponent } from './components/patient-form/patient-form.component';
import { DoctorListComponent } from './components/doctor-list/doctor-list.component';
import { DoctorFormComponent } from './components/doctor-form/doctor-form.component';

export const routes: Routes = [
  { path: '', redirectTo: '/patients', pathMatch: 'full' },
  { path: 'patients', component: PatientListComponent },
  { path: 'patients/new', component: PatientFormComponent },
  { path: 'patients/edit/:id', component: PatientFormComponent },
  { path: 'doctors', component: DoctorListComponent },
  { path: 'doctors/new', component: DoctorFormComponent },
  { path: 'doctors/edit/:id', component: DoctorFormComponent },
];
```

**Patrón de rutas:**
- `/patients` → Lista (READ)
- `/patients/new` → Formulario creación (CREATE)
- `/patients/edit/:id` → Formulario edición (UPDATE)
- DELETE se maneja desde la lista con confirmación

**Navegación en template:**
```html
<a routerLink="/patients/new">Nuevo Paciente</a>
<a [routerLink]="['/patients/edit', patient.id]">Editar</a>
```

---

## 🎯 Lógica de Negocio

### Paso 8: Implementar reglas de nombres

**Requerimiento 1 - Crear:** Inicial nombre + inicial apellido + '-' + registro

El formulario tiene dos campos clave: `fullName` (nombre completo para calcular iniciales) y `registro` (identificador).

```typescript
private getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName.substring(0, 2).toLowerCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toLowerCase();
}

// Ejemplo: fullName="María Benavidez", registro="paciente1" → "mb-paciente1"
const initials = this.getInitials(formValue.fullName);
const newName = initials + '-' + formValue.registro;
```

**Requerimiento 2 - Editar:** Agregar '-editado' a todos los campos

```typescript
private addEditado(value: string | number): string {
  const str = String(value);
  return str.endsWith('-editado') ? str : str + '-editado';
}

// Se aplica a name, avatar, age, phone (patients)
// Se aplica a name, lastName, gender, address (doctors)
```

**¿Por qué verificar con endsWith?**
- Evita agregar '-editado' múltiples veces si se edita varias veces

**Tabla de Pacientes con Avatar**

La lista de pacientes muestra el avatar como imagen circular:

```html
<img [src]="patient.avatar" alt="Avatar" class="avatar-img" />
```

---

## ▶️ Ejecutar la Aplicación

### Paso 9: Iniciar servidor de desarrollo

```bash
npx ng serve
```

O con host abierto:
```bash
npx ng serve --host 0.0.0.0
```

La aplicación estará disponible en: **http://localhost:4200**

### Paso 10: Compilar para producción

```bash
npx ng build --configuration production
```

Los archivos se generan en `dist/clinic-app/`.

---

## 🔌 API Endpoints

**Base URL:** `https://69fac43888a7af0ecca7bd80.mockapi.io/clinic-api/v1`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/patients` | Listar todos los pacientes |
| GET | `/patients/:id` | Obtener un paciente |
| POST | `/patients` | Crear paciente |
| PUT | `/patients/:id` | Actualizar paciente |
| DELETE | `/patients/:id` | Eliminar paciente |
| GET | `/doctors` | Listar todos los doctores |
| GET | `/doctors/:id` | Obtener un doctor |
| POST | `/doctors` | Crear doctor |
| PUT | `/doctors/:id` | Actualizar doctor |
| DELETE | `/doctors/:id` | Eliminar doctor |

---

## 💡 Conceptos Clave Aprendidos

### 1. Componentes Standalone
Angular moderno elimina la necesidad de NgModules. Cada componente declara sus propias dependencias:

```typescript
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule]
})
```

### 2. Signals
Nueva API reactiva que reemplaza a los Observables para estado local:

```typescript
// Crear
patients = signal<Patient[]>([]);

// Leer
console.log(patients());

// Actualizar
patients.set(newData);
patients.update(list => [...list, newItem]);
```

### 3. Control Flow Moderno
Sintaxis de templates más limpia (Angular 17+):

```html
<!-- Antes: *ngIf -->
@if (loading()) {
  <div>Cargando...</div>
}

<!-- Antes: *ngFor -->
@for (patient of patients(); track patient.id) {
  <tr>...</tr>
}
```

### 4. Inyección de Dependencias
Constructor-based injection (forma moderna y limpia):

```typescript
constructor(
  private patientService: PatientService,
  private router: Router
) {}
```

### 5. HttpClient
Servicio centralizado para HTTP:
- Devuelve Observables
- Maneja automáticamente JSON
- Interceptores disponibles para auth, logging, etc.

---

## 🛠️ Comandos Útiles

```bash
# Crear componente
npx ng generate component nombre-componente

# Crear servicio
npx ng generate service nombre-servicio

# Crear interfaz
npx ng generate interface nombre-interfaz

# Servidor de desarrollo
npx ng serve

# Compilar
npx ng build

# Tests
npx ng test
```

---

## ✅ Checklist de Funcionalidades

- [x] CRUD completo de Pacientes
- [x] CRUD completo de Doctores
- [x] Navegación entre vistas
- [x] Formularios con validación
- [x] Confirmación antes de eliminar
- [x] Manejo de estados (loading, error, empty)
- [x] Lógica de nombres (iniciales + registro)
- [x] Sufijo '-editado' en ediciones
- [x] Avatar visible en lista de pacientes
- [x] Diseño responsive básico
- [x] Documentación completa

---

## 📄 Licencia

Proyecto educativo para gestión clínica.

---

**¡Listo!** La aplicación está completa y documentada. Para cualquier duda sobre un componente específico, revisa los archivos en `src/app/`.
