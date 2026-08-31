export interface LoginCredentials {
  cedula: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token: string;
  user: {
    id: number;
    roles: string[];
    cambiar_contrasena: boolean;
  };
  persona: {
    id: number;
    nombre?: string;
    nombres?: string;
    apellido?: string;
    apellidos?: string;
    cedula: string;
  };
}

export interface CambiarClavePayload {
  password: string;
  password_confirmation: string;
}

export interface LaravelValidationError {
  message: string;
  errors: Record<string, string[]>;
}
