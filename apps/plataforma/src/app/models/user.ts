export class User {
    id: number;
    username: string;
    password: string;
    // tslint:disable-next-line: variable-name
    unique_name: string;
    // tslint:disable-next-line: variable-name
    family_name: string;
    token?: string;
}
