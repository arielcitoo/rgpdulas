import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import Swal, { SweetAlertIcon } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SweetalertService {

  constructor(
    private router: Router,
  ) { }

  showMessage(title: string, text: string, icono: SweetAlertIcon, timer: number, url: string) {
    Swal.fire({
      title: title,
      text: text,
      icon: icono,
      allowOutsideClick: false,
      confirmButtonText: 'Aceptar',
      timer: timer,
      timerProgressBar: true,
      customClass: {
        confirmButton: 'p-button',
      }
    }).then((result) => {
      // location.href = url;
      this.router.navigate([url]);
    });
  }

  showMessageCallback(title: string, text: string, icono: SweetAlertIcon, timer: number) {
    Swal.fire({
      title: title,
      text: text,
      icon: icono,
      allowOutsideClick: false,
      confirmButtonText: 'Aceptar',
      timer: timer,
      timerProgressBar: true,
      customClass: {
        confirmButton: 'p-button',
      }
    }).then((result) => {
      // location.href = url;
    });
  }
  showWaiting(method: string) {
    let html;
    switch (method) {
      case 'GET':
        html = 'Obteniendo información...';
        break;
      case 'POST':
        html = 'Guardando información...';
        break;
      case 'PUT':
        html = 'Actualizando información...';
        break;
      case 'DELETE':
        html = 'Eliminando información...';
        break;

      default:
        html = 'Cargando información...';
        break;
    }
    Swal.fire({
      html: html,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      }
    });
  }

  closeModal() {
    Swal.close();
  }
}


