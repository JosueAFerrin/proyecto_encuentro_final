// Tipos de usuario
export interface User {
  id: number;
  username: string;
  email: string;
  role: 'organizador' | 'asistente';
}

export interface UserCreate {
  username: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

// Tipos de evento
export interface Event {
  id: number;
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  lugar: string;
  organizador_id: number;
  is_active?: boolean;
  precio?: number;
  capacidad?: number;
  entradas_disponibles?: number;
}

export interface EventCreate {
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  lugar: string;
  organizador_id: number;
  precio?: number;
  capacidad?: number;
}

export interface EventUpdate extends Partial<EventCreate> {}

// Tipos de ubicación/localidad
export interface Location {
  id: number;
  nombre: string;
  descripcion?: string;
  capacidad: number;
  precio: number;
  evento_id: number;
  entradas_disponibles: number;
}

export interface LocationCreate {
  nombre: string;
  descripcion?: string;
  capacidad: number;
  precio: number;
  evento_id: number;
}

export interface LocationUpdate extends Partial<LocationCreate> {}

// Tipos de compra
export interface Purchase {
  id: number;
  usuario_id: number;
  evento_id: number;
  ubicacion_id: number;
  cantidad: number;
  precio_total: number;
  fecha_compra: string;
  estado: 'pendiente' | 'confirmada' | 'cancelada';
}

export interface PurchaseCreate {
  usuario_id: number;
  evento_id: number;
  ubicacion_id: number;
  cantidad: number;
}

// Tipos de ticket
export interface Ticket {
  id: number;
  codigo: string;
  estado: 'disponible' | 'reservado' | 'vendido' | 'usado';
  evento_id?: number;
  usuario_id?: number;
  fecha_creacion?: string;
}

export interface TicketCreate {
  codigo: string;
  estado: string;
  evento_id?: number;
  usuario_id?: number;
}

// Tipos de pago
export interface Payment {
  id: number;
  monto: number;
  metodo_pago: string;
  estado: 'pendiente' | 'completado' | 'fallido' | 'cancelado';
  usuario_id: number;
  fecha_pago: string;
  purchase_id?: number;
}

export interface PaymentCreate {
  monto: number;
  metodo_pago: string;
  usuario_id: number;
  purchase_id?: number;
}

// Tipos de notificación
export interface Notification {
  id: number;
  usuario_id: number;
  titulo: string;
  mensaje: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  leida: boolean;
  fecha_creacion: string;
}

// Tipos de respuesta de API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

// Tipos para el estado de la aplicación
export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  notifications: Notification[];
}

// Tipos para el contexto de autenticación
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: UserCreate) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
