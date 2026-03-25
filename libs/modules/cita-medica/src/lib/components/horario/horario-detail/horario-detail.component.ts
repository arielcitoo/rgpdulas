import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HorarioService } from '@pgr-cns/services/cita-medica';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-horario-detail',
  templateUrl: './horario-detail.component.html',
  styleUrls: ['./horario-detail.component.scss'],
})
export class HorarioDetailComponent implements OnInit {
  horarioId: number = 0;
  horario: any;
  items: MenuItem[] = [];

  menuTable: MenuItem[] = [];
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private horarioService: HorarioService
  ) { }

  ngOnInit(): void {
    this.items = [
      {
        label: 'Horas',
        icon: 'pi pi-fw pi-home',
        command: () => {
          this.router.navigate([`/admin/citaMedica/horario/horario-detail/`]);
        },
      },
    ];
    this.route.params.subscribe((routeParams) => {
      if (routeParams.id) {
        this.horarioId = routeParams.id;
        this.getData();
      }
    });
  }

  async getData() {
    this.horario = await lastValueFrom(
      this.horarioService.getById(this.horarioId)
    );
  }

  close() {
    this.router.navigate(['/admin/citaMedica/horario/horario-list']);
  }
}
