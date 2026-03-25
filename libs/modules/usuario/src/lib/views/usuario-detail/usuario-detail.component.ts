import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RrhhPersonaService } from '../../services/rrhh-persona.service';

@Component({
  selector: 'pgr-cns-usuario-detail',
  templateUrl: './usuario-detail.component.html',
  styleUrls: ['./usuario-detail.component.scss'],
})
export class UsuarioDetailComponent implements OnInit {
  user: any;
  persona: any;
  image: any;
  imageToShow: any;
  isImageLoading!: boolean;
  links: any;

  constructor(
    private authService: AuthService,
    private rrhhPersonaService: RrhhPersonaService,
    private router: Router,
    private route: ActivatedRoute,
  ) {

  }

  ngOnInit(): void {
    this.user = this.authService.identityClaims;
    this.rrhhPersonaService
      .getPersona(this.user.document, this.user.birthdate)
      .subscribe(async (data) => {
        this.persona = data;
        this.links = [
          { title: 'Datos Empleo', routeLink: `empleo/${this.persona.empleadoId}` },
          { title: 'Tarjeta', routeLink: `tarjeta/${this.persona.id}/${this.persona.numeroDocumento}` },
        ];
        this.router.navigate([this.links[0].routeLink], { relativeTo: this.route, skipLocationChange: true });
        this.getImagen();
      });
  }

  getImagen() {
    this.isImageLoading = true;
    this.rrhhPersonaService.getFotoProfile(this.persona.imagenId).subscribe(
      (dataimage) => {
        this.createImageFromBlob(dataimage);
        this.isImageLoading = false;
      },
      (error) => {
        this.isImageLoading = false;
      }
    );
  }

  createImageFromBlob(image: Blob) {
    let reader = new FileReader();
    reader.addEventListener(
      'load',
      () => {
        this.imageToShow = reader.result;
      },
      false
    );
    if (image) {
      reader.readAsDataURL(image);
    }
  }

  onTabChange(event: any) {
    this.router.navigate([this.links[event.index].routeLink], { relativeTo: this.route, skipLocationChange: true });
  }
}
