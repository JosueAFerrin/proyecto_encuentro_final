import React, { useState, useEffect } from 'react';
import { Location } from '../../types.ts';
import { MapPin, Users, DollarSign, Check, X } from 'lucide-react';

interface SeatMapProps {
  locations: Location[];
  selectedSeats: { [key: number]: number };
  onSeatSelect: (locationId: number, quantity: number) => void;
  maxSeatsPerLocation?: number;
}

const SeatMap: React.FC<SeatMapProps> = ({
  locations,
  selectedSeats,
  onSeatSelect,
  maxSeatsPerLocation = 10,
}) => {
  const [hoveredLocation, setHoveredLocation] = useState<number | null>(null);

  const getLocationStatus = (location: Location) => {
    const selectedQuantity = selectedSeats[location.id] || 0;
    const available = location.entradas_disponibles;
    
    if (available === 0) return 'sold-out';
    if (selectedQuantity > 0) return 'selected';
    if (available <= 5) return 'low-availability';
    return 'available';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sold-out':
        return 'bg-gray-300 text-gray-500 cursor-not-allowed';
      case 'selected':
        return 'bg-primary-600 text-white cursor-pointer';
      case 'low-availability':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300 cursor-pointer';
      default:
        return 'bg-green-100 text-green-800 border-green-300 cursor-pointer hover:bg-green-200';
    }
  };

  const handleSeatClick = (location: Location) => {
    if (location.entradas_disponibles === 0) return;
    
    const currentSelected = selectedSeats[location.id] || 0;
    const maxAllowed = Math.min(location.entradas_disponibles, maxSeatsPerLocation);
    
    if (currentSelected === 0) {
      onSeatSelect(location.id, 1);
    } else if (currentSelected < maxAllowed) {
      onSeatSelect(location.id, currentSelected + 1);
    } else {
      onSeatSelect(location.id, 0);
    }
  };

  const handleQuantityChange = (locationId: number, newQuantity: number) => {
    const location = locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    const maxAllowed = Math.min(location.entradas_disponibles, maxSeatsPerLocation);
    const quantity = Math.max(0, Math.min(newQuantity, maxAllowed));
    
    onSeatSelect(locationId, quantity);
  };

  const getTotalPrice = () => {
    return Object.entries(selectedSeats).reduce((total, [locationId, quantity]) => {
      const location = locations.find(loc => loc.id === parseInt(locationId));
      return total + (location?.precio || 0) * quantity;
    }, 0);
  };

  const getTotalSeats = () => {
    return Object.values(selectedSeats).reduce((total, quantity) => total + quantity, 0);
  };

  return (
    <div className="space-y-6">
      {/* Resumen de selección */}
      {getTotalSeats() > 0 && (
        <div className="card bg-primary-50 border-primary-200">
          <h3 className="text-lg font-semibold text-primary-900 mb-3">
            Resumen de Selección
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary-600" />
              <span className="text-primary-900">
                {getTotalSeats()} asiento{getTotalSeats() !== 1 ? 's' : ''} seleccionado{getTotalSeats() !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary-600" />
              <span className="text-primary-900 font-semibold">
                Total: ${getTotalPrice().toLocaleString()}
              </span>
            </div>
            <button
              onClick={() => {
                Object.keys(selectedSeats).forEach(locationId => {
                  onSeatSelect(parseInt(locationId), 0);
                });
              }}
              className="text-sm text-primary-600 hover:text-primary-700 underline"
            >
              Limpiar selección
            </button>
          </div>
        </div>
      )}

      {/* Mapa de asientos */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Selecciona tus Asientos
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((location) => {
            const status = getLocationStatus(location);
            const selectedQuantity = selectedSeats[location.id] || 0;
            
            return (
              <div
                key={location.id}
                className={`border rounded-lg p-4 transition-all duration-200 ${getStatusColor(status)}`}
                onMouseEnter={() => setHoveredLocation(location.id)}
                onMouseLeave={() => setHoveredLocation(null)}
                onClick={() => handleSeatClick(location)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{location.nombre}</h4>
                  {status === 'selected' && (
                    <Check className="h-4 w-4" />
                  )}
                  {status === 'sold-out' && (
                    <X className="h-4 w-4" />
                  )}
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>
                      {location.entradas_disponibles} disponible{location.entradas_disponibles !== 1 ? 's' : ''}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-medium">${location.precio.toLocaleString()}</span>
                  </div>
                  
                  {location.descripcion && (
                    <p className="text-xs opacity-75">{location.descripcion}</p>
                  )}
                </div>

                {/* Controles de cantidad */}
                {status !== 'sold-out' && (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuantityChange(location.id, selectedQuantity - 1);
                      }}
                      disabled={selectedQuantity === 0}
                      className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    
                    <span className="min-w-[2rem] text-center font-medium">
                      {selectedQuantity}
                    </span>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuantityChange(location.id, selectedQuantity + 1);
                      }}
                      disabled={selectedQuantity >= Math.min(location.entradas_disponibles, maxSeatsPerLocation)}
                      className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Leyenda */}
      <div className="card bg-gray-50">
        <h4 className="font-medium text-gray-900 mb-3">Leyenda</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
            <span>Disponible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
            <span>Pocas disponibles</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary-600 rounded"></div>
            <span>Seleccionado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span>Agotado</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatMap;
