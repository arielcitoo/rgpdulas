import { Component, Input, OnInit, Output, EventEmitter, OnChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import * as printjs from 'print-js';
import { fromEvent, map, Observable } from 'rxjs';
@Component({
  selector: 'pgr-cns-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.scss'],
})
export class PdfViewerComponent implements OnInit, OnChanges {
  @Input() pdf: any;
  @Input() height: string;
  @Input() enviarCorreo = false;
  @Output() onSelectColor = new EventEmitter();
  @Output() onSelectDataPdf = new EventEmitter();

  menuPdf: MenuItem[];
  color = '#024c45';
  backColor = '#024c45';

  constructor(private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.menuPdf = [
      {
        label: 'Abrir en otra ventana',
        icon: 'pi pi-fw pi-external-link',
        command: () => {
          window.open(this.pdf?.url);
        },
      },
      {
        label: 'Descargar',
        icon: 'pi pi-fw pi-download',
        command: () => {
          this.downloadPdf(this.pdf?.blob);
        },
      },
      {
        label: 'Imprimir',
        icon: 'pi pi-fw pi-print',
        command: () => {
          this.imprimir();
        },
      },
    ];
  }

  ngOnChanges() {
    this.menuPdf = [
      {
        label: 'Abrir en otra ventana',
        icon: 'pi pi-fw pi-external-link',
        command: () => {
          window.open(this.pdf?.url);
        },
      },
      {
        label: 'Descargar',
        icon: 'pi pi-fw pi-download',
        command: () => {
          this.downloadPdf(this.pdf?.blob);
        },
      },
      {
        label: 'Imprimir',
        icon: 'pi pi-fw pi-print',
        command: () => {
          this.imprimir();
        },
      },
    ];
    // if (this.enviarCorreo) {
    //   this.menuPdf.push({
    //     label: 'Enviar a Correo',
    //     icon: 'pi pi-cloud-upload',
    //     command: () => {
    //       this.selectDataPdf(this.pdf?.blob);
    //     },
    //   });
    // }
  }

  downloadPdf(value: any) {

    const fileName = Math.random().toString(36).substring(7);
    if (navigator.msSaveBlob) {
      navigator.msSaveBlob(value, fileName);
    } else {
      const link = document.createElement('a');
      if (link.download !== undefined) {
        link.setAttribute('href', URL.createObjectURL(value));
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }

  imprimir() {
    const reader = new FileReader();
    reader.readAsDataURL(this.pdf.blob);
    reader.onloadend = function () {
      let base64data = reader.result;
      base64data = String(base64data).replace(/^data:.+;base64,/, '');
      printjs({
        printable: base64data,
        type: 'pdf',
        base64: true,
      });
    };
  }

  changeColor() {
    this.backColor = this.color;
    this.onSelectColor.emit(this.color);
  }

  toBase64(blob: Blob): Observable<string> {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    return fromEvent(reader, 'load').pipe(map(() => reader.result as string));
  }

  selectDataPdf(pdf: Blob) {
    this.toBase64(pdf).subscribe((base64) => {
      this.onSelectDataPdf.emit(base64);
    });
  }
}
