import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './doctor-list.component.html',
  styleUrl: './doctor-list.component.css'
})
export class DoctorListComponent implements OnInit {
  doctors = signal<Doctor[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private doctorService: DoctorService) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.loading.set(true);
    this.error.set(null);
    this.doctorService.getAll().subscribe({
      next: (data) => {
        this.doctors.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar doctores: ' + err.message);
        this.loading.set(false);
      }
    });
  }

  deleteDoctor(id: string): void {
    if (!confirm('¿Estás seguro de eliminar este doctor?')) return;
    
    this.doctorService.delete(id).subscribe({
      next: () => {
        this.doctors.update(list => list.filter(d => d.id !== id));
      },
      error: (err) => {
        this.error.set('Error al eliminar: ' + err.message);
      }
    });
  }
}
