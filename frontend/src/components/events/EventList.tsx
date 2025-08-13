import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Search, Calendar, MapPin, Users, Filter } from 'lucide-react';
import { Event } from '../../types.ts';
import apiService from '../../services/api.ts';
import toast from 'react-hot-toast';

const EventList: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchTerm, selectedCategory]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const eventsData = await apiService.getEvents();
      setEvents(eventsData);
    } catch (error) {
      toast.error('Error al cargar los eventos');
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    // Filtrar por término de búsqueda
    if (searchTerm) {
      filtered = filtered.filter(
        (event) =>
          event.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.lugar.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrar por categoría (si se implementa)
    if (selectedCategory) {
      filtered = filtered.filter((event) => event.categoria === selectedCategory);
    }

    setFilteredEvents(filtered);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy, HH:mm', { locale: es });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Eventos Disponibles</h1>
        <p className="text-gray-600">Descubre y reserva tu lugar en los mejores eventos</p>
      </div>

      {/* Filtros y búsqueda */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Buscar eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field min-w-[150px]"
          >
            <option value="">Todas las categorías</option>
            <option value="concierto">Conciertos</option>
            <option value="conferencia">Conferencias</option>
            <option value="deporte">Deportes</option>
            <option value="teatro">Teatro</option>
            <option value="festival">Festivales</option>
          </select>
          
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Limpiar
          </button>
        </div>
      </div>

      {/* Resultados */}
      <div className="mb-4">
        <p className="text-gray-600">
          {filteredEvents.length} evento{filteredEvents.length !== 1 ? 's' : ''} encontrado{filteredEvents.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Grid de eventos */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Calendar className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron eventos</h3>
          <p className="text-gray-600">
            {searchTerm || selectedCategory 
              ? 'Intenta ajustar tus filtros de búsqueda'
              : 'No hay eventos disponibles en este momento'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <div key={event.id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="aspect-w-16 aspect-h-9 mb-4 bg-gray-200 rounded-lg flex items-center justify-center">
                <Calendar className="h-12 w-12 text-gray-400" />
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">
                  {event.nombre}
                </h3>
                
                <p className="text-gray-600 text-sm line-clamp-3">
                  {event.descripcion}
                </p>
                
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(event.fecha_inicio)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{event.lugar}</span>
                  </div>
                  
                  {event.entradas_disponibles !== undefined && (
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{event.entradas_disponibles} entradas disponibles</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between pt-3">
                  {event.precio ? (
                    <span className="text-lg font-bold text-primary-600">
                      ${event.precio.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500">Precio variable</span>
                  )}
                  
                  <Link
                    to={`/events/${event.id}`}
                    className="btn-primary text-sm px-4 py-2"
                  >
                    Ver Detalles
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventList;
