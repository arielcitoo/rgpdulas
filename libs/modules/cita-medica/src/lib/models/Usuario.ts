// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedico } from "@pgr-cns/models/vigencia";

export interface Usuario {
    id: string;
    userName: string;
    phoneNumber: string;
    email: string;
    nombres: string;
    numeroDocumento: string;
    fechaNacimiento: Date;
    centroMedicoId: number | null;
    centroMedico: CentroMedico | null;
    key: any;
}
