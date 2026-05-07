import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {
  patients = signal<Patient[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private patientService: PatientService) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.error.set(null);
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
        this.patients.update(list => list.filter(p => p.id !== id));
      },
      error: (err) => {
        this.error.set('Error al eliminar: ' + err.message);
      }
    });
  }
}
