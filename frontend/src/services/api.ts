import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, UserCreate, LoginCredentials, AuthResponse,
  Event, EventCreate, EventUpdate,
  Location, LocationCreate, LocationUpdate,
  Purchase, PurchaseCreate,
  Ticket, TicketCreate,
  Payment, PaymentCreate,
  Notification
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar token de autenticación
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Interceptor para manejar errores
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Servicios de autenticación
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response: AxiosResponse<AuthResponse> = await this.api.post('/api/v1/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  }

  async register(userData: UserCreate): Promise<User> {
    const response: AxiosResponse<User> = await this.api.post('/api/v1/users/users/', userData);
    return response.data;
  }

  // Servicios de eventos
  async getEvents(): Promise<Event[]> {
    const response: AxiosResponse<Event[]> = await this.api.get('/api/v1/eventos/');
    return response.data;
  }

  async getEvent(id: number): Promise<Event> {
    const response: AxiosResponse<Event> = await this.api.get(`/api/v1/eventos/${id}`);
    return response.data;
  }

  async createEvent(eventData: EventCreate): Promise<Event> {
    const response: AxiosResponse<Event> = await this.api.post('/api/v1/eventos/', eventData);
    return response.data;
  }

  async updateEvent(id: number, eventData: EventUpdate): Promise<Event> {
    const response: AxiosResponse<Event> = await this.api.put(`/api/v1/eventos/${id}`, eventData);
    return response.data;
  }

  async deleteEvent(id: number): Promise<void> {
    await this.api.delete(`/api/v1/eventos/${id}`);
  }

  // Servicios de ubicaciones
  async getLocations(eventId?: number): Promise<Location[]> {
    const url = eventId ? `/api/v1/locations/?event_id=${eventId}` : '/api/v1/locations/';
    const response: AxiosResponse<Location[]> = await this.api.get(url);
    return response.data;
  }

  async getLocation(id: number): Promise<Location> {
    const response: AxiosResponse<Location> = await this.api.get(`/api/v1/locations/${id}`);
    return response.data;
  }

  async createLocation(locationData: LocationCreate): Promise<Location> {
    const response: AxiosResponse<Location> = await this.api.post('/api/v1/locations/', locationData);
    return response.data;
  }

  async updateLocation(id: number, locationData: LocationUpdate): Promise<Location> {
    const response: AxiosResponse<Location> = await this.api.put(`/api/v1/locations/${id}`, locationData);
    return response.data;
  }

  async deleteLocation(id: number): Promise<void> {
    await this.api.delete(`/api/v1/locations/${id}`);
  }

  // Servicios de compras
  async getPurchases(): Promise<Purchase[]> {
    const response: AxiosResponse<Purchase[]> = await this.api.get('/api/v1/purchases/');
    return response.data;
  }

  async getPurchase(id: number): Promise<Purchase> {
    const response: AxiosResponse<Purchase> = await this.api.get(`/api/v1/purchases/${id}`);
    return response.data;
  }

  async createPurchase(purchaseData: PurchaseCreate): Promise<Purchase> {
    const response: AxiosResponse<Purchase> = await this.api.post('/api/v1/purchases/', purchaseData);
    return response.data;
  }

  async deletePurchase(id: number): Promise<void> {
    await this.api.delete(`/api/v1/purchases/${id}`);
  }

  // Servicios de tickets
  async getTickets(): Promise<Ticket[]> {
    const response: AxiosResponse<Ticket[]> = await this.api.get('/api/v1/tickets/');
    return response.data;
  }

  async getTicket(id: number): Promise<Ticket> {
    const response: AxiosResponse<Ticket> = await this.api.get(`/api/v1/tickets/${id}`);
    return response.data;
  }

  async createTicket(ticketData: TicketCreate): Promise<Ticket> {
    const response: AxiosResponse<Ticket> = await this.api.post('/api/v1/tickets/', ticketData);
    return response.data;
  }

  async updateTicket(id: number, ticketData: TicketCreate): Promise<Ticket> {
    const response: AxiosResponse<Ticket> = await this.api.put(`/api/v1/tickets/${id}`, ticketData);
    return response.data;
  }

  async deleteTicket(id: number): Promise<void> {
    await this.api.delete(`/api/v1/tickets/${id}`);
  }

  // Servicios de pagos
  async getPayments(): Promise<Payment[]> {
    const response: AxiosResponse<Payment[]> = await this.api.get('/api/v1/payments/');
    return response.data;
  }

  async getPayment(id: number): Promise<Payment> {
    const response: AxiosResponse<Payment> = await this.api.get(`/api/v1/payments/${id}`);
    return response.data;
  }

  async createPayment(paymentData: PaymentCreate): Promise<Payment> {
    const response: AxiosResponse<Payment> = await this.api.post('/api/v1/payments/', paymentData);
    return response.data;
  }

  async updatePayment(id: number, paymentData: PaymentCreate): Promise<Payment> {
    const response: AxiosResponse<Payment> = await this.api.put(`/api/v1/payments/${id}`, paymentData);
    return response.data;
  }

  async deletePayment(id: number): Promise<void> {
    await this.api.delete(`/api/v1/payments/${id}`);
  }

  // Servicios de notificaciones
  async getNotifications(): Promise<Notification[]> {
    const response: AxiosResponse<Notification[]> = await this.api.get('/notifications/');
    return response.data;
  }

  async markNotificationAsRead(id: number): Promise<void> {
    await this.api.put(`/notifications/${id}/read`);
  }

  // Servicios de usuarios
  async getUsers(): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.api.get('/api/v1/users/');
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/api/v1/users/me');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
