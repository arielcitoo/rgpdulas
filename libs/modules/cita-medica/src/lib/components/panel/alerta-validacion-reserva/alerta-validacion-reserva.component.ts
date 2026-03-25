import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-alerta-validacion-reserva',
  templateUrl: './alerta-validacion-reserva.component.html',
  styleUrls: ['./alerta-validacion-reserva.component.scss']
})
export class AlertaValidacionReservaComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  title = 'Alerta de Validación de Reserva';

  alertas: any[] = [];
  constructor() {
    //
  }

  ngOnInit() {
    //
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
       this.alertas = this.data?.alertas || [];
      }
    }
  }

  close(confirm: boolean) {
    this.toggle = false;
    this.onClosed.emit(confirm);
  }
}
