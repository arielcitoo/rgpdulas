/* CONTROLLER ADD-HORA
======================================= */
import { Component, Output, EventEmitter } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HorasService } from '@pgr-cns/services/cita-medica';
import { SelectButtonModule } from 'primeng/selectbutton';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-add-hora',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DialogModule, ButtonModule, SelectButtonModule],
  templateUrl: './add-hora.component.html',
  styleUrls: ['./add-hora.component.scss']
})

export class AddHoraComponent {

  /* ATTRIBUTES
  -------------------------*/
  msg!: any;
  consultorio!: any;
  horarios!: any[];
  horasAvailable!: any;
  horasSelected!: any[];
  state!: boolean;
  @Output() onChange = new EventEmitter();

  /* METHODS
  -------------------------*/
  constructor(
    private pipe: DatePipe,
    private horasService: HorasService) {
  }

  show(consultorio: any) {
    this.consultorio = consultorio;
    this.getHorasDisponibles();
    this.horasSelected = consultorio.horasEnLinea || [];
    this.state = true;
  }

  async getHorasDisponibles() {
    try {
      const fecha = new Date();
      fecha.setDate(fecha.getDate());
      const data: any = {
        fechaReserva: this.pipe.transform(fecha, 'yyyy-MM-dd'),
        horaId: 0,
      }
      const response = await lastValueFrom(this.horasService.getByConsultorio(this.consultorio.consultorioId, this.consultorio.medicoUsuarioId, data)) ?? [];
      this.horarios = response;
    } catch (e) {
      console.error(e);
    }
  }

  aceptar() {
    this.onChange.emit(
      {
        consultorioId: this.consultorio.consultorioId,
        medicoUsuarioId: this.consultorio.medicoUsuarioId,
        horasAvailable: this.horasAvailable,
        horasSelected: this.horasSelected
      }
    );
    this.state = false;
  }

  close() {
    this.state = false;
  }

  /* METHODS AUX
  -------------------------*/
  toggleHora(hora: any) {
    const index = this.horasSelected.findIndex(
      h => h.horaId === hora.id
    );
    if (index > -1) {
      this.horasSelected.splice(index, 1);
    } else {
      this.horasSelected.push({
        consultorioHorarioId: hora.consultorioHorarioId,
        horaId: hora.id
      });
    }
  }

  isHoraSelected(hora: any): boolean {
    return this.horasSelected.some(h => h.horaId === hora.id);
  }
}
