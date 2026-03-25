import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdscripcionTemporalService, AseguradoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-validacion-adscripcion-form',
  templateUrl: './validacion-adscripcion-form.component.html',
  styleUrls: ['./validacion-adscripcion-form.component.scss']
})
export class ValidacionAdscripcionFormComponent implements OnInit {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Validación de consultorio';
  consultorio: any;
  consultorios: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private consultorioService: ConsultorioService,
    private adscripcionTemporalService: AdscripcionTemporalService,
    private aseguradoService: AseguradoService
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

  async getConsultorios() {
    this.consultorios = await lastValueFrom(this.consultorioService.getAll({ centroMedicoId: this.data.centroMedicoId }));
    if (this.data.isReasignado) {
      this.f.consultorioReasignadoId.setValue(this.data.consultorioReasignadoId);
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      isValidado: [false, [Validators.required]],
      isReasignado: [false, [Validators.required]],
      consultorioReasignadoId: [null],
      isValidForm: [null, [Validators.required]]
    });
  }

  async setValueForm() {
    if (this.data.isReasignado) {
      this.getConsultorios();
    }
    this.consultorio = await lastValueFrom(this.consultorioService.getById(this.data.consultorioId));
    this.dataForm.setValue({
      id: this.data.id,
      isValidado: this.data.isValidado,
      isReasignado: this.data.isReasignado,
      consultorioReasignadoId: this.data.consultorioReasignadoId,
      isValidForm: this.data.isValidado || this.data.isReasignado ? true : null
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
    this.validate();
  }


  async validate() {
    let data: any = {
      grupoFamiliarId: this.data.grupoFamiliarId,
      centroMedicoId: this.data.centroMedicoId,
      consultorioId: 0,
      ubicacionRegionalId: this.data.ubicacionRegionalId,
    };
    data.consultorioId = this.f.isValidado.value ? this.data.consultorioId : this.f.consultorioReasignadoId.value;
    this.aseguradoService.postConsultorio(data).subscribe({
      next: (x: any) => {
        let dataValidation = {
          id: this.f.id.value,
          isValidado: this.f.isValidado.value,
          isReasignado: this.f.isReasignado.value,
          consultorioReasignadoId: this.f.consultorioReasignadoId.value,
        };
        this.adscripcionTemporalService.put(this.f.id.value, dataValidation).subscribe({
          next: () => {
            this.close(true);
            this.messageService.add({
              severity: 'success', summary: '¡Registro exitoso!', detail: 'Se valido correctamente',
            });
          },
          error: () => {
            this.dataForm.enable();
            this.messageService.add({
              severity: 'warn', summary: 'Error', detail: 'No se pudo validar el registro',
            });
          },
          complete: () => {
            this.dataForm.enable();
          },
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

  updateValidationForm() {
    this.f.consultorioReasignadoId.setValue(null);
    this.f.consultorioReasignadoId.removeValidators(Validators.required);
    if (this.f.isReasignado.value) {
      this.f.consultorioReasignadoId.addValidators(Validators.required);
    }
    this.f.consultorioReasignadoId.updateValueAndValidity();
  }

  onChangeIsReasignado() {
    if (this.f.isReasignado.value) {
      this.getConsultorios();
      this.f.isValidado.setValue(false);
    }
    this.updateValidationForm();
  }

  onChangeIsValidado() {
    if (this.f.isValidado.value) {
      this.f.consultorioReasignadoId.setValue(null);
      this.f.isReasignado.setValue(false);
    }
    this.updateValidationForm();
  }

  onChangeValidForm() {
    if (this.f.isValidado.value || this.f.isReasignado.value) {
      this.f.isValidForm.setValue(true);
    } else {
      this.f.isValidForm.setValue(null);
    }
  }
}
