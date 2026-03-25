import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-detail',
  templateUrl: './consultorio-detail.component.html',
  styleUrls: ['./consultorio-detail.component.scss'],
})
export class ConsultorioDetailComponent implements OnInit {
  consultorioId: number = 0;
  consultorio: any;
  centroMedico: any;
  items: MenuItem[] = [];
  menuTable: MenuItem[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private consultorioService: ConsultorioService,
    private centroMedicoService: CentroMedicoService
  ) { }

  ngOnInit(): void {
    this.items = [
      {
        label: 'Horarios',
        icon: 'pi pi-fw pi-home',
        command: () => {
          this.router.navigate([`/admin/citaMedica/horario/horario-detail/`]);
        },
      },
      {
        label: 'Medicos',
        icon: 'pi pi-fw pi-home',
        command: () => {
          this.router.navigate([`/admin/citaMedica/horario/horario-detail/`]);
        },
      },
    ];
    this.route.params.subscribe((routeParams) => {
      if (routeParams.id) {
        this.consultorioId = routeParams.id;
        this.getData();
      }
    });
  }

  async getData() {
    this.consultorio = await lastValueFrom(
      this.consultorioService.getById(this.consultorioId)
    );
    if (this.consultorio) {
      this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.consultorio.centroMedicoId));
    }
  }

  close() {
    this.router.navigate(['/admin/citaMedica/consultorio/consultorio-list']);
  }
}
