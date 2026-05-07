import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctor-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './doctor-form.component.html',
  styleUrl: './doctor-form.component.css'
})
export class DoctorFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = signal(false);
  doctorId = signal<string | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.doctorId.set(id);
      this.loadDoctor(id);
    }
  }

  initForm(): void {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      registro: ['', Validators.required],
      gender: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  loadDoctor(id: string): void {
    this.loading.set(true);
    this.doctorService.getById(id).subscribe({
      next: (doctor) => {
        const nameParts = doctor.name.split('-');
        const registro = nameParts.length > 1 ? nameParts.slice(1).join('-') : doctor.name;
        
        this.form.patchValue({
          fullName: '',
          registro: registro.replace('-editado', ''),
          gender: doctor.gender.replace('-editado', ''),
          address: doctor.address.replace('-editado', '')
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar doctor: ' + err.message);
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

    if (this.isEdit() && this.doctorId()) {
      const doctorData: Partial<Doctor> = {
        name: this.addEditado(formValue.registro),
        lastName: this.addEditado(formValue.registro),
        gender: this.addEditado(formValue.gender),
        address: this.addEditado(formValue.address)
      };

      this.doctorService.update(this.doctorId()!, doctorData).subscribe({
        next: () => {
          this.router.navigate(['/doctors']);
        },
        error: (err) => {
          this.error.set('Error al actualizar: ' + err.message);
          this.saving.set(false);
        }
      });
    } else {
      const initials = this.getInitials(formValue.fullName);
      const newName = initials + '-' + formValue.registro;

      const doctorData: Omit<Doctor, 'id'> = {
        name: newName,
        lastName: formValue.fullName,
        gender: formValue.gender,
        address: formValue.address
      };

      this.doctorService.create(doctorData).subscribe({
        next: () => {
          this.router.navigate(['/doctors']);
        },
        error: (err) => {
          this.error.set('Error al crear: ' + err.message);
          this.saving.set(false);
        }
      });
    }
  }
}
