import { WeatherLocation } from '../types/nexus';

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  iconName: string;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  weatherCode: number;
  description: string;
  tempMax: number;
  tempMin: number;
  iconName: string;
}

export interface WeatherData {
  current: CurrentWeather;
  forecast: DailyForecast[];
  location: WeatherLocation;
  lastUpdated: string;
}

export function getWeatherCondition(code: number): { description: string; iconName: string } {
  switch (code) {
    case 0:
      return { description: 'Cielo despejado', iconName: 'Sun' };
    case 1:
      return { description: 'Mayormente despejado', iconName: 'SunMedium' };
    case 2:
      return { description: 'Parcialmente nublado', iconName: 'CloudSun' };
    case 3:
      return { description: 'Cubierto', iconName: 'Cloud' };
    case 45:
    case 48:
      return { description: 'Niebla persistente', iconName: 'CloudFog' };
    case 51:
    case 53:
    case 55:
      return { description: 'Llovizna suave', iconName: 'CloudDrizzle' };
    case 61:
      return { description: 'Lluvia leve', iconName: 'CloudRain' };
    case 63:
      return { description: 'Lluvia moderada', iconName: 'CloudRain' };
    case 65:
      return { description: 'Lluvia torrencial', iconName: 'CloudRainWind' };
    case 71:
    case 73:
    case 75:
      return { description: 'Nevada', iconName: 'Snowflake' };
    case 77:
      return { description: 'Granizo', iconName: 'CloudHail' };
    case 80:
    case 81:
    case 82:
      return { description: 'Chubascos intensos', iconName: 'CloudRainWind' };
    case 85:
    case 86:
      return { description: 'Chubascos de nieve', iconName: 'Snowflake' };
    case 95:
      return { description: 'Tormenta eléctrica', iconName: 'CloudLightning' };
    case 96:
    case 99:
      return { description: 'Tormenta con granizo', iconName: 'Zap' };
    default:
      return { description: 'Cielo variable', iconName: 'Cloud' };
  }
}

const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export async function fetchWeatherData(
  location: WeatherLocation,
  unit: 'celsius' | 'fahrenheit' = 'celsius'
): Promise<WeatherData> {
  const tempUnitParam = unit === 'fahrenheit' ? '&temperature_unit=fahrenheit' : '';
  const windUnitParam = unit === 'fahrenheit' ? '&wind_speed_unit=mph' : '';

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto${tempUnitParam}${windUnitParam}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error del servidor meteorológico: ${response.statusText}`);
  }

  const data = await response.json();
  const current = data.current;
  const condition = getWeatherCondition(current.weather_code);

  const forecast: DailyForecast[] = [];
  const daily = data.daily;
  if (daily && daily.time) {
    for (let i = 0; i < Math.min(daily.time.length, 5); i++) {
      const dateStr = daily.time[i];
      const d = new Date(dateStr + 'T12:00:00');
      const dayName = i === 0 ? 'Hoy' : dayNames[d.getDay()];
      const dayCond = getWeatherCondition(daily.weather_code[i]);

      forecast.push({
        date: dateStr,
        dayName,
        weatherCode: daily.weather_code[i],
        description: dayCond.description,
        tempMax: Math.round(daily.temperature_2m_max[i]),
        tempMin: Math.round(daily.temperature_2m_min[i]),
        iconName: dayCond.iconName,
      });
    }
  }

  return {
    current: {
      temperature: Math.round(current.temperature_2m),
      apparentTemperature: Math.round(current.apparent_temperature),
      humidity: Math.round(current.relative_humidity_2m),
      windSpeed: Math.round(current.wind_speed_10m),
      weatherCode: current.weather_code,
      description: condition.description,
      iconName: condition.iconName,
    },
    forecast,
    location,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export async function searchCities(query: string): Promise<WeatherLocation[]> {
  if (!query || query.trim().length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query.trim()
  )}&count=6&language=es&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Error al buscar ciudades');
  }

  const data = await response.json();
  if (!data.results || !Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item: { name: string; country?: string; admin1?: string; latitude: number; longitude: number }) => ({
    name: item.admin1 ? `${item.name}, ${item.admin1}` : item.name,
    country: item.country || '',
    latitude: item.latitude,
    longitude: item.longitude,
  }));
}
