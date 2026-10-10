import React, { useState, useEffect } from 'react';
import {
  Cloud,
  Sun,
  SunMedium,
  CloudSun,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  Snowflake,
  CloudHail,
  CloudLightning,
  Zap,
  Wind,
  Droplets,
  Thermometer,
  MapPin,
  RefreshCw,
  Search,
  AlertCircle
} from 'lucide-react';
import { WeatherLocation, NexusSettings } from '../../types/nexus';
import { fetchWeatherData, searchCities, WeatherData } from '../../services/weather';
import { getAccentStyles } from '../../utils/theme';

interface WeatherWidgetProps {
  settings: NexusSettings;
  onUpdateLocation: (location: WeatherLocation) => void;
  onToggleUnit: () => void;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  settings,
  onUpdateLocation,
  onToggleUnit,
}) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // City Search Modal
  const [isCityModalOpen, setIsCityModalOpen] = useState<boolean>(false);
  const [cityQuery, setCityQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<WeatherLocation[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const accent = getAccentStyles(settings.accentColor);

  const loadWeather = async (loc = settings.weatherLocation) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchWeatherData(loc, settings.weatherUnit);
      setWeatherData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo obtener la información meteorológica.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(settings.weatherLocation);
  }, [settings.weatherLocation, settings.weatherUnit]);

  const handleSearchCities = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchCities(cityQuery);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCity = (loc: WeatherLocation) => {
    onUpdateLocation(loc);
    setIsCityModalOpen(false);
    setCityQuery('');
    setSearchResults([]);
  };

  const renderWeatherIcon = (iconName: string, className = 'w-6 h-6') => {
    switch (iconName) {
      case 'Sun':
        return <Sun className={`${className} text-amber-400`} />;
      case 'SunMedium':
        return <SunMedium className={`${className} text-amber-400`} />;
      case 'CloudSun':
        return <CloudSun className={`${className} text-amber-300`} />;
      case 'Cloud':
        return <Cloud className={`${className} text-zinc-300`} />;
      case 'CloudFog':
        return <CloudFog className={`${className} text-zinc-400`} />;
      case 'CloudDrizzle':
        return <CloudDrizzle className={`${className} text-sky-400`} />;
      case 'CloudRain':
        return <CloudRain className={`${className} text-blue-400`} />;
      case 'CloudRainWind':
        return <CloudRainWind className={`${className} text-blue-400`} />;
      case 'Snowflake':
        return <Snowflake className={`${className} text-sky-200`} />;
      case 'CloudHail':
        return <CloudHail className={`${className} text-zinc-200`} />;
      case 'CloudLightning':
        return <CloudLightning className={`${className} text-purple-400`} />;
      case 'Zap':
        return <Zap className={`${className} text-amber-400`} />;
      default:
        return <Cloud className={`${className} text-zinc-400`} />;
    }
  };

  const unitSymbol = settings.weatherUnit === 'fahrenheit' ? '°F' : '°C';
  const windUnitSymbol = settings.weatherUnit === 'fahrenheit' ? 'mph' : 'km/h';

  return (
    <div className="flex flex-col h-full justify-between space-y-4">
      {/* Top Header Location & Controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsCityModalOpen(true)}
          className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white transition-colors truncate text-left group"
          title="Cambiar ubicación"
        >
          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="font-medium truncate">{settings.weatherLocation.name}</span>
          <span className="text-[10px] text-zinc-500 opacity-0 group-hover:opacity-100">
            (Cambiar)
          </span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleUnit}
            className="px-1.5 py-0.5 rounded text-[11px] font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
            title="Alternar °C / °F"
          >
            {unitSymbol}
          </button>
          <button
            type="button"
            onClick={() => loadWeather()}
            disabled={isLoading}
            className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-40 transition-colors"
            title="Actualizar"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading && !weatherData ? (
        <div className="py-8 flex flex-col items-center justify-center space-y-2 text-center">
          <RefreshCw className="w-5 h-5 text-zinc-400 animate-spin" />
          <p className="text-xs text-zinc-400">Cargando pronóstico del tiempo...</p>
        </div>
      ) : errorMessage && !weatherData ? (
        <div className="py-6 px-3 rounded-lg bg-zinc-900/40 border border-zinc-800 text-center space-y-2">
          <AlertCircle className="w-5 h-5 text-zinc-400 mx-auto" />
          <p className="text-xs text-zinc-400">{errorMessage}</p>
          <button
            onClick={() => loadWeather()}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-xs transition-colors"
          >
            Reintentar
          </button>
        </div>
      ) : weatherData ? (
        <div className="space-y-3.5">
          {/* Current Temperature & Icon */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-semibold text-white tabular-nums tracking-tight">
                  {weatherData.current.temperature}
                </span>
                <span className="text-base font-normal text-zinc-400">{unitSymbol}</span>
              </div>
              <p className="text-xs text-zinc-400 capitalize mt-0.5">
                {weatherData.current.description}
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 shrink-0">
              {renderWeatherIcon(weatherData.current.iconName, 'w-8 h-8')}
            </div>
          </div>

          {/* Meteorological Parameters Strip */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80">
            <div className="px-2 py-1.5 rounded-md bg-zinc-900/50 border border-zinc-800/60 flex flex-col">
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-zinc-500" />
                Sensación
              </span>
              <span className="text-xs font-medium text-zinc-200 mt-0.5 tabular-nums">
                {weatherData.current.apparentTemperature}{unitSymbol}
              </span>
            </div>

            <div className="px-2 py-1.5 rounded-md bg-zinc-900/50 border border-zinc-800/60 flex flex-col">
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Droplets className="w-3 h-3 text-zinc-500" />
                Humedad
              </span>
              <span className="text-xs font-medium text-zinc-200 mt-0.5 tabular-nums">
                {weatherData.current.humidity}%
              </span>
            </div>

            <div className="px-2 py-1.5 rounded-md bg-zinc-900/50 border border-zinc-800/60 flex flex-col">
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Wind className="w-3 h-3 text-zinc-500" />
                Viento
              </span>
              <span className="text-xs font-medium text-zinc-200 mt-0.5 tabular-nums">
                {weatherData.current.windSpeed} <span className="text-[9px] text-zinc-500">{windUnitSymbol}</span>
              </span>
            </div>
          </div>

          {/* 5-Day Forecast Row */}
          <div className="pt-2 border-t border-zinc-800/80">
            <span className="text-[11px] text-zinc-400 block mb-2 font-medium">
              Próximos días
            </span>
            <div className="grid grid-cols-5 gap-1 text-center">
              {weatherData.forecast.map((fc) => (
                <div
                  key={fc.date}
                  className="px-1 py-1.5 rounded-md bg-zinc-900/40 border border-zinc-800/40 flex flex-col items-center justify-between min-h-[60px]"
                >
                  <span className="text-[10px] text-zinc-400 font-medium">{fc.dayName}</span>
                  <div className="my-1">
                    {renderWeatherIcon(fc.iconName, 'w-3.5 h-3.5')}
                  </div>
                  <div className="text-[10px] tabular-nums leading-none">
                    <span className="text-zinc-200 font-medium">{fc.tempMax}°</span>
                    <span className="text-zinc-500 block text-[9px] mt-0.5">{fc.tempMin}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* City Switcher Modal */}
      {isCityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
            <h3 className="text-base font-semibold text-white mb-1.5">Cambiar Ubicación</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Escribe el nombre de tu ciudad para consultar el pronóstico real en directo.
            </p>

            <form onSubmit={handleSearchCities} className="flex items-center gap-2 mb-4">
              <input
                type="text"
                placeholder="Ej: Madrid, Barcelona, Valencia, Bogotá..."
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                autoFocus
                className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
              />
              <button
                type="submit"
                disabled={isSearching || !cityQuery.trim()}
                className={`px-3 py-2 text-xs font-medium text-white rounded-lg ${accent.bg} ${accent.bgHover} disabled:opacity-40 transition-colors flex items-center gap-1`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Buscar</span>
              </button>
            </form>

            {/* Results list */}
            <div className="space-y-1 max-h-52 overflow-y-auto mb-4">
              {isSearching ? (
                <div className="py-6 text-center text-xs text-zinc-400">
                  Buscando ciudades...
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((loc, idx) => (
                  <button
                    key={`${loc.name}-${idx}`}
                    type="button"
                    onClick={() => handleSelectCity(loc)}
                    className="w-full flex items-center justify-between p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-left border border-zinc-800/80 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-medium text-zinc-200">{loc.name}</p>
                      <p className="text-[11px] text-zinc-500">{loc.country}</p>
                    </div>
                    <span className="text-[11px] text-blue-400 font-medium">Elegir</span>
                  </button>
                ))
              ) : cityQuery && !isSearching ? (
                <div className="py-4 text-center text-xs text-zinc-500">
                  No se encontraron resultados para "{cityQuery}".
                </div>
              ) : null}
            </div>

            <div className="flex justify-end pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setIsCityModalOpen(false)}
                className="px-4 py-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
