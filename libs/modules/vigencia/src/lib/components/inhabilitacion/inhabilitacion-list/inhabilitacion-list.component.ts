import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AseguradosService, InvalidacionService, ReservasService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-inhabilitacion-list',
  templateUrl: './inhabilitacion-list.component.html',
  styleUrls: ['./inhabilitacion-list.component.scss']
})
export class InhabilitacionListComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  menuTable: MenuItem[] = [];
  search: string = '';
  selectedItem: any;
  showForm: boolean = false;
  blockGrid = false;
  loadingGrid = false;
  openForm: boolean = false;
  dataForm: any;
  params: any;
  regionalId: number = 0;
  centroMedicoId: number = 0;
  regional: any;
  centroMedico: any;

  optionsEstado: any = [
    { value: false, descripcion: "PENDIENTE" },
    { value: true, descripcion: "CONCLUIDO" },
  ];
  estadoSelected: any = false;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private reservasService: ReservasService,
    private router: Router,
    private localStorage: LocalStorageService,
    private centroMedicoService: CentroMedicoService,
    private invalidacionService: InvalidacionService
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Inhabilitados';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      let regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
      }
      let centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (centros) {
        this.centroMedicoId = Number(centros.valores[0].valor);
      }
    }
    this.getDataVigencia();
    this.changeStateMenu(true);
    this.getData(1, 10);
  }

  async getDataVigencia() {
    this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.centroMedicoId));
  }

  onChangeEstado() {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    this.changeStateMenu(true);
    let filter = {
      centroMedicoId: this.centroMedicoId,
      estado: this.estadoSelected,
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.invalidacionService.getPage(filter).subscribe((response: any) => {

      this.data = response;
      this.items = this.data.items;
      this.total = this.data.total;
      this.loadingGrid = false;
    });
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar la reserva de ${this.dataForm.hora.inicioDetalle} - ${this.dataForm.hora.finDetalle}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(this.dataForm.id).subscribe((response) => {
          this.getData(1, 10);
          this.changeStateMenu(true);
          this.dataForm = undefined;
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Se borró correctamente la confirmación',
          });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { },
    });
  }

  onRowSelect(event: any) {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = event.data;
  }

  onRowUnselect() {
    this.changeStateMenu(true);
  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [];
    } else {
      this.menuTable = [
        {
          label: 'Ver',
          icon: 'pi pi-fw pi-eye',
          command: () => {
            this.openForm = true;
          },
        }
      ];
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.selectedItem = null;
      this.changeStateMenu(false);
      this.getData(1, 10);
    }
  }

}
