import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = signal(false);
  patientId = signal<string | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.patientId.set(id);
      this.loadPatient(id);
    }
  }

  initForm(): void {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      registro: ['', Validators.required],
      avatar: ['', Validators.required],
      age: ['', Validators.required],
      phone: ['', Validators.required]
    });
  }

  loadPatient(id: string): void {
    this.loading.set(true);
    this.patientService.getById(id).subscribe({
      next: (patient) => {
        // Al editar, extraemos el nombre y registro del campo name
        const nameParts = patient.name.split('-');
        const registro = nameParts.length > 1 ? nameParts.slice(1).join('-') : patient.name;
        
        this.form.patchValue({
          fullName: '', // No tenemos el nombre original, lo dejamos vacío para que lo rellene
          registro: registro.replace('-editado', ''),
          avatar: patient.avatar,
          age: typeof patient.age === 'string' ? patient.age.replace('-editado', '') : patient.age,
          phone: patient.phone.replace('-editado', '')
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar paciente: ' + err.message);
        this.loading.set(false);
      }
    });
  }

  private getInitials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length < 2) return fullName.substring(0, 2).toLowerCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toLowerCase();
  }

  private addEditado(value: string | number): string {
    const str = String(value);
    return str.endsWith('-editado') ? str : str + '-editado';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const formValue = this.form.value;

    if (this.isEdit() && this.patientId()) {
      const patientData: Partial<Patient> = {
        name: this.addEditado(formValue.registro),
        avatar: this.addEditado(formValue.avatar),
        age: this.addEditado(formValue.age),
        phone: this.addEditado(formValue.phone)
      };

      this.patientService.update(this.patientId()!, patientData).subscribe({
        next: () => {
          this.router.navigate(['/patients']);
        },
        error: (err) => {
          this.error.set('Error al actualizar: ' + err.message);
          this.saving.set(false);
        }
      });
    } else {
      const initials = this.getInitials(formValue.fullName);
      const newName = initials + '-' + formValue.registro;

      const patientData: Omit<Patient, 'id'> = {
        name: newName,
        avatar: formValue.avatar,
        age: formValue.age,
        phone: formValue.phone
      };

      this.patientService.create(patientData).subscribe({
        next: () => {
          this.router.navigate(['/patients']);
        },
        error: (err) => {
          this.error.set('Error al crear: ' + err.message);
          this.saving.set(false);
        }
      });
    }
  }
}
