import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-preview-programacion-rehabilitacion',
  templateUrl: './preview-programacion-rehabilitacion.component.html',
  styleUrls: ['./preview-programacion-rehabilitacion.component.scss'],
})
export class PreviewProgramacionRehabilitacionComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  title = 'Confirmación';
  programaciones: any[] = [];
  programacionCompleta = false;
  constructor() {
    //
  }

  ngOnInit() {
    //
  }

  ngOnChanges(changes: SimpleChanges): void {
    // if ('toggle' in changes) {
    // }
    if ('data' in changes) {
      if (this.toggle) {
        this.generateProgramaciones();
      }
    }
  }

  generateProgramaciones() {
    // Validaciones iniciales
    if (!this.data || !this.data.cantidadProgramacion) {
      this.programaciones = [];
      this.programacionCompleta = false;
      return;
    }

    const cantidadTotal = this.data.cantidadProgramacion;
    const fichasDisponibles = this.data.fichas || [];
    const numeroInicioSesion = Math.max(1, this.data.numeroInicioSesion || 1);
    
    // Verificar si la programación está completa
    const sesionesConFicha = cantidadTotal - numeroInicioSesion + 1;
    this.programacionCompleta = fichasDisponibles.length >= sesionesConFicha;
    
    // Generar programaciones
    this.programaciones = [];
    
    for (let numeroSesion = 1; numeroSesion <= cantidadTotal; numeroSesion++) {
      let fichaAsignada = null;
      
      // Solo asignar ficha si estamos en el rango de inicio de sesiones
      if (numeroSesion >= numeroInicioSesion) {
        const indiceFicha = numeroSesion - numeroInicioSesion;
        fichaAsignada = fichasDisponibles[indiceFicha] || null;
      }
      this.programaciones.push({
        numero: numeroSesion,
        ficha: fichaAsignada,
        tieneReserva: fichaAsignada !== null,
        esPendiente: numeroSesion < numeroInicioSesion
      });
    }
  }

  close(type: boolean) {
    this.toggle = false;
    this.onClosed.emit(type);
  }
}
