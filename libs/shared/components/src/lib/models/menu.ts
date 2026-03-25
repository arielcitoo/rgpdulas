export interface Menu {
    data: string;
    key: number;
    label: string;
    parent: number;
    rolRecursoId: number;
    children: Menu[];
}
