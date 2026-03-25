import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InvalidacionService, ReservasService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-inhabilitacion-form',
  templateUrl: './inhabilitacion-form.component.html',
  styleUrls: ['./inhabilitacion-form.component.scss']
})
export class InhabilitacionFormComponent implements OnInit {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Habilitación Asegurados';
  consultorio: any;
  reservas: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private reservasService: ReservasService,
    private invalidacionService: InvalidacionService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
        }
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      isHabilitado: [false, [Validators.required]],
    });
  }

  async setValueForm() {
    this.reservas = await lastValueFrom(this.reservasService
      .getReservasByAsegurado({ aseguradoId: this.data.aseguradoId, estadoReservaId: 4 }));
    this.dataForm.setValue({
      id: this.data.id,
      isHabilitado: this.data.isHabilitado,
    });
    if (this.data.estado) {
      this.dataForm.disable();
    }
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.habilitar();
  }

  async habilitar() {
    let data: any = {
      id: this.f.id.value,
      isHabilitado: this.f.isHabilitado.value,
      estado: this.f.isHabilitado.value,
    };
    this.invalidacionService.put(this.f.id.value, data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({
          severity: 'success', summary: '¡Registro exitoso!', detail: 'Se habilito correctamente',
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  get f() {
    return this.dataForm.controls;
  }
}
