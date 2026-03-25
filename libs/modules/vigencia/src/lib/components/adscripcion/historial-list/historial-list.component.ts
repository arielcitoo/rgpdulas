import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AdscripcionService } from '@pgr-cns/services/vigencia';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-historial-list',
  templateUrl: './historial-list.component.html',
  styleUrls: ['./historial-list.component.scss']
})
export class HistorialListComponent implements OnInit, OnChanges {
  @Input() grupoFamiliarId = 0;

  loadingGrid = false;

  search = '';

  listaAdscripcion: any = [];
  listaAdscripcionCopy: any = [];
  AdscripcionSelected: any;


  constructor(
    private adscripcionService: AdscripcionService
  ) { }

  ngOnInit(): void {
    if (this.grupoFamiliarId > 0) {
      this.getDataAdscripcion();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('grupoFamiliarId' in changes) {
      if (this.grupoFamiliarId > 0) {
        this.getDataAdscripcion();
      }
    }
  }

  async getDataAdscripcion() {
    this.listaAdscripcion = await lastValueFrom(this.adscripcionService.getHistorialByGrupoFamiliar({ grupoFamiliarId: this.grupoFamiliarId }));
  }

  onRowSelect() { return; }

  onRowUnselect() {
    this.AdscripcionSelected = null;
  }
}
