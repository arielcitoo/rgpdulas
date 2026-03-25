import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { HorarioService, ConsultorioHorarioService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-horario-list',
  templateUrl: './horario-list.component.html',
  styleUrls: ['./horario-list.component.scss'],
  providers: [MessageService, ConfirmationService],
})
export class HorarioListComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;

  menuTable: MenuItem[] = [];
  search = '';

  selectedItem: any;

  showForm = false;
  blockGrid = false;
  loadingGrid = false;

  regionales: any = [];
  regionalSelected: any;

  centrosMedicos: any = [];
  centroMedicoSelected: any;

  openForm = false;
  dataForm: any;

  params: any;

  consultoriosByHorario: any;

  constructor(
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private horarioService: HorarioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,

  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Horarios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    this.getRegional();
    this.changeStateMenu(true);
  }

  async getRegional() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales.length > 1 ? 0 : this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.getCentrosMedicos();
    }

  }

  onChangeRegional(data: any) {
    this.getCentrosMedicos();
    this.getData(1, 10);
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected = this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.getData(1, 10);
    }
  }
  async getConsultoriosId(idHorario: number) {
    let result = await lastValueFrom(
      this.consultorioHorarioService.getByHorario({
        HorarioId: idHorario
      })
    );
    result = Array.from(new Set(result.map((x: { consultorioId: any; }) => x.consultorioId)));
    return result;
  }

  onChangeCentroMedico(data: any) {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    if (this.centroMedicoSelected > 0) {
      const filter = {
        regionalId: this.regionalSelected,
        centroMedicoId:
          this.centroMedicoSelected == undefined ||
            this.centroMedicoSelected == null
            ? 0
            : this.centroMedicoSelected,
        search: this.search,
        pageNumber: page,
        pageSize: take,
      };
      this.loadingGrid = true;
      this.horarioService.getPage(filter).subscribe((response) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
      });
    }
  }

  async delete() {
    let mensaje =  `¿Desea eliminar ${this.dataForm.descripcion}?`;
    this.consultoriosByHorario = await this.getConsultoriosId(this.dataForm.id);

    if(this.consultoriosByHorario.length === 0){
      this.confirmationService.confirm({
        message: mensaje,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-info-circle',
        acceptLabel: 'Si',
        accept: () => {
          this.horarioService.delete(this.dataForm.id).subscribe((response) => {
            this.getData(1, 10);
            this.changeStateMenu(true);
            this.dataForm = undefined;
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Se borró correctamente el horario',
            });
            return response;
          });
        },
        rejectLabel: 'No',
        reject: () => { return; },
      });
    } else {
      mensaje = `El horario se encuentra asignado a ${this.consultoriosByHorario.length} consultorio(s) activo(s). No es posible eliminarlo.`;
      this.messageService.add({
          severity: 'warn',
          summary: 'Advertencia',
          detail: mensaje,
        });
    }

  }

  onRowSelect(event: any) {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = event.data;
  }

  onRowUnselect(event: any) {
    this.changeStateMenu(true);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [
        {
          label: 'Nuevo',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.openForm = true;
            this.dataForm = null;
          },
        },
      ];
    } else {
      this.menuTable = [
        {
          label: 'Nuevo',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.openForm = true;
            this.dataForm = null;
          },
        },
        {
          label: 'Editar',
          id: 'alm_alm-btedit',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = this.selectedItem;
            this.openForm = true;
          },
        },
        {
          label: 'Eliminar',
          id: 'alm_alm-btdelete',
          icon: 'pi pi-fw pi-trash',
          styleClass: 'commonButtons',
          command: () => {
            this.delete();
          },
        },
        {
          label: 'Ver',
          id: 'krd_ls-btview',
          icon: 'pi pi-fw pi-eye',
          styleClass: 'commonButtons',
          command: () => {
            this.router.navigate([
              `/admin/citaMedica/horario/horario-detail/${this.selectedItem.id}`,
            ]);
          },
        },
      ];
    }
    // this.menuTable = this.menuBarService.disableMenuOptions(
    //   this.menuTable,
    //   this.route.snapshot.data.manager
    // );
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
    }
  }
}
