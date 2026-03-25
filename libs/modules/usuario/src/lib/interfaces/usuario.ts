export interface Usuario{
    id: number;
    matricula: string;
    empleadoId: number;
    primerApellido: string;
    segundoApellido: string;
    nombres: string;
    numeroDocumento: string;
    extencion: string;
    profesionOcupacion: string;
    correoElectronico: string;
    celulares: string;
    telefonos: string;
    fechaNacimiento: string;
    genero: string;
    zona: string;
    direccion: string;
    imagenId: number;
    skype: string;
    isValidado: boolean;
}

export interface DatosEmpleo{
    id:number;
    nroContrato: string;
    fechaInicio: string;
    fechaFin: string;
    estado:string;
    regionalesDescripcion:string;
    oficinasDescripcion:string;
    divisionesDescripcion:string;
    seccionesDescripcion:string;
    unidadesDescripcion:string;
    tipoContrato:string;
    areaTrabajo:string;
}
export interface Gestion{
    gestion:number
}
export interface Mes{
    code: string,
    nombre: string 
}
export interface Tarjeta{
    nro: number;
    dia: string;
    entradaM: string;
    salidaM: string;
    entradaT: string;
    salidaT: string;
    observaciones: string;
    tipoTarjeta: number;
    horaEM: string;
    horaSM: string;
    horaET: string;
    horaST: string;
    marcacionExcepcion: string;
    fecha: string;
    minAtraso1: number;
    minAtraso2: number;
    diaLaboral: number;
    horarioId: number;
    mediaJornadaTarde: number;
    minutosAtraso: number;
    faltasEntrada: number;
    faltasSalida: number;
    faltasDiaCompleto: number;
}
export interface DataResponse {
    hasItems: boolean;
    items: Usuario[];
    total: number;
    page: number;
    pages: number;
}