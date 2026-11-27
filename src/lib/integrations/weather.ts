// Open-Meteo: free, no API key, CORS-enabled. Called from the browser.
export interface Weather { temp: number; feels: number; code: number; summary: string; wind: number; rainChance: number; high: number; low: number; place: string; isDay: boolean }

const CODES: Record<number, string> = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
};

export async function fetchWeather(lat: number, lon: number, place: string): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Weather unavailable');
  const j = await r.json();
  const code = j.current.weather_code as number;
  return {
    temp: j.current.temperature_2m, feels: j.current.apparent_temperature, code, summary: CODES[code] ?? 'Mixed', wind: j.current.wind_speed_10m,
    rainChance: j.daily.precipitation_probability_max?.[0] ?? 0, high: j.daily.temperature_2m_max[0], low: j.daily.temperature_2m_min[0], place, isDay: !!j.current.is_day,
  };
}

export async function geocode(q: string): Promise<{ name: string; lat: number; lon: number; country: string }[]> {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
  if (!r.ok) return [];
  const j = await r.json();
  return (j.results ?? []).map((x: { name: string; latitude: number; longitude: number; country: string; admin1?: string }) => ({ name: x.admin1 && x.admin1 !== x.name ? `${x.name}, ${x.admin1}` : x.name, lat: x.latitude, lon: x.longitude, country: x.country }));
}

export function outfitAdvice(w: Weather): string {
  const wet = w.rainChance >= 50 || [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(w.code);
  const t = w.feels;
  let base: string;
  if (t < 3) base = 'Proper cold: wool coat, a knit underneath, scarf. Boots over trainers.';
  else if (t < 9) base = 'Coat weather. A knit under a wool coat, or an overshirt under a padded jacket.';
  else if (t < 14) base = 'Layering weather — a knit or overshirt with a light jacket you can take off.';
  else if (t < 19) base = 'Light layers. A shirt or tee with an overshirt or unstructured jacket.';
  else base = 'Warm — breathable cotton or linen, no outer layer needed.';
  if (wet) base += ' Rain likely: skip suede, take a water-resistant layer.';
  if (w.wind > 30) base += ' Windy, so leave the loose scarf.';
  return base;
}
