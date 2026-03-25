import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TarjetaAsistenciaComponent } from './tarjeta-asistencia.component';

describe('TarjetaAsistenciaComponent', () => {
  let component: TarjetaAsistenciaComponent;
  let fixture: ComponentFixture<TarjetaAsistenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TarjetaAsistenciaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TarjetaAsistenciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
