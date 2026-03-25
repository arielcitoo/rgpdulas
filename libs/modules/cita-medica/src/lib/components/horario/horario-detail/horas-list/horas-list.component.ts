import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HorasService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-horas-list',
  templateUrl: './horas-list.component.html',
  styleUrls: ['./horas-list.component.scss'],
})
export class HorasListComponent implements OnInit {
  @Input() horarioId: number = 0;
  @Input() dataHorario: any;
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  loadingGrid = false;
  menuTable: MenuItem[] = [];

  openForm: boolean = false;
  dataForm: any;
  params: any;


  constructor(
    private horasService: HorasService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.changeStateMenu(true);
    this.getData(1, 10);
  }

  getData(page: number, take: number) {
    let filter = {
      horarioId: this.horarioId,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.horasService.getPage(this.horarioId, filter).subscribe((response) => {
      this.data = response;
      this.items = this.data.items;
      this.total = this.data.total;
      this.loadingGrid = false;
    });
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  changeStateMenu(value: boolean) {
    this.menuTable = [
      {
        label: 'Añadir Horas',
        icon: 'pi pi-fw pi-plus-circle',
        command: () => {
          this.openForm = true;
          this.dataForm = null;
        },
      },
      {
        label: 'Hora Adicional',
        icon: 'pi pi-fw pi-plus-circle',
        command: () => {
          this.crearNuevaHora();
        },
      },
    ];
  }

  crearNuevaHora() {
    this.confirmationService.confirm({
      message: `Esta seguro de crear una hora Adicional?`,
      header: 'Confirmación de creación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        let data = {
          horarioId: Number(this.horarioId),
        };
        this.horasService.post(data).subscribe({
          next: (x: any) => {
            this.messageService.add({
              severity: 'success',
              summary: '¡Confirmación exitoso!',
              detail: 'Se guardo correctamente',
            });
            this.getData(1, 10);
          },
          error: () => {
            this.dataForm.enable();
            this.messageService.add({
              severity: 'warn',
              summary: 'Error',
              detail: 'No se pudo guardar la reserva',
            });
          },
          complete: () => {
            this.dataForm.enable();
          },
        });
      },
      rejectLabel: 'No',
      reject: () => { },
    });
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      const currentUrl = this.router.url;
      this.router.navigate([currentUrl]).then(() => {
        window.location.reload();
      });
    }
  }
}
