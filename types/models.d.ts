export interface Persona {
  id: number;
  nombres: string;
  apellidos: string;
  cedula?: string;
}

export interface User {
  id: number;
  email: string;
  persona?: Persona;
}

export interface UserData {
  usuario: User;
  roles: string[];
  permisos: string[];
}
