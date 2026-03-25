import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService } from '@pgr-cns/services/cita-medica';


@Component({
  selector: 'pgr-cns-phone-form',
  templateUrl: './phone-form.component.html',
  styleUrls: ['./phone-form.component.scss']
})
export class PhoneFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() asegurado: any;
  @Output() onClosed = new EventEmitter();
  @Output() onAsignData = new EventEmitter();

  dataForm: FormGroup = this.fb.group({});
  title = 'Asignar Nro. Telefonico';

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private AseguradoService: AseguradosService,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    // if ('toggle' in changes) {
    // }
    if ('asegurado' in changes) {
      if (this.asegurado) {
        this.buildForm();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }


  buildForm() {
    this.dataForm = this.fb.group({
      celular: [null, [Validators.required]]
    });
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      this.dataForm.disable();
      return;
    }
    this.edit();
  }

  async edit() {
    const data = {
      celular: String(this.dataForm.controls.celular.value),
      aseguradoId: this.asegurado.aseguradoId,
    };
    this.AseguradoService.putPhone(data).subscribe({
      next: (x: any) => {
        this.onAsignData.emit(this.dataForm.controls.celular.value);
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo guardar el registro',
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
