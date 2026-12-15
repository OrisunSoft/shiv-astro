export interface CityRecord {
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone_iana: string;
}

export const CITIES_DB: CityRecord[] = [
  { city: 'Aligarh', state: 'Uttar Pradesh', country: 'India', latitude: 27.8974, longitude: 78.0880, timezone_iana: 'Asia/Kolkata' },
  { city: 'Khair (Aligarh Tehsil)', state: 'Uttar Pradesh', country: 'India', latitude: 27.9436, longitude: 77.8404, timezone_iana: 'Asia/Kolkata' },
  { city: 'Atrauli (Aligarh Tehsil)', state: 'Uttar Pradesh', country: 'India', latitude: 28.0315, longitude: 78.2856, timezone_iana: 'Asia/Kolkata' },
  { city: 'Iglas (Aligarh Tehsil)', state: 'Uttar Pradesh', country: 'India', latitude: 27.7118, longitude: 77.9371, timezone_iana: 'Asia/Kolkata' },
  { city: 'Gabhana (Aligarh Tehsil)', state: 'Uttar Pradesh', country: 'India', latitude: 28.0419, longitude: 77.9449, timezone_iana: 'Asia/Kolkata' },
  { city: 'Hathras', state: 'Uttar Pradesh', country: 'India', latitude: 27.5951, longitude: 78.0504, timezone_iana: 'Asia/Kolkata' },
  { city: 'Sikandra Rao', state: 'Uttar Pradesh', country: 'India', latitude: 27.6889, longitude: 78.3833, timezone_iana: 'Asia/Kolkata' },
  { city: 'Sadabad', state: 'Uttar Pradesh', country: 'India', latitude: 27.4383, longitude: 78.0381, timezone_iana: 'Asia/Kolkata' },
  { city: 'Etah', state: 'Uttar Pradesh', country: 'India', latitude: 27.5625, longitude: 78.6615, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kasganj', state: 'Uttar Pradesh', country: 'India', latitude: 27.8056, longitude: 78.6458, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bulandshahr', state: 'Uttar Pradesh', country: 'India', latitude: 28.4069, longitude: 77.8498, timezone_iana: 'Asia/Kolkata' },
  { city: 'Khurja', state: 'Uttar Pradesh', country: 'India', latitude: 28.2528, longitude: 77.8544, timezone_iana: 'Asia/Kolkata' },
  { city: 'Firozabad', state: 'Uttar Pradesh', country: 'India', latitude: 27.1591, longitude: 78.3957, timezone_iana: 'Asia/Kolkata' },
  { city: 'Mainpuri', state: 'Uttar Pradesh', country: 'India', latitude: 27.2286, longitude: 79.0253, timezone_iana: 'Asia/Kolkata' },
  { city: 'Etawah', state: 'Uttar Pradesh', country: 'India', latitude: 26.7855, longitude: 79.0158, timezone_iana: 'Asia/Kolkata' },
  { city: 'Farrukhabad', state: 'Uttar Pradesh', country: 'India', latitude: 27.3906, longitude: 79.5801, timezone_iana: 'Asia/Kolkata' },
  { city: 'Muzaffarnagar', state: 'Uttar Pradesh', country: 'India', latitude: 29.4727, longitude: 77.7085, timezone_iana: 'Asia/Kolkata' },
  { city: 'Saharanpur', state: 'Uttar Pradesh', country: 'India', latitude: 29.9680, longitude: 77.5552, timezone_iana: 'Asia/Kolkata' },
  { city: 'Budaun', state: 'Uttar Pradesh', country: 'India', latitude: 28.0369, longitude: 79.1266, timezone_iana: 'Asia/Kolkata' },
  { city: 'Shahjahanpur', state: 'Uttar Pradesh', country: 'India', latitude: 27.8815, longitude: 79.9109, timezone_iana: 'Asia/Kolkata' },
  { city: 'Sitapur', state: 'Uttar Pradesh', country: 'India', latitude: 27.5619, longitude: 80.6820, timezone_iana: 'Asia/Kolkata' },
  { city: 'Sultanpur', state: 'Uttar Pradesh', country: 'India', latitude: 26.2648, longitude: 82.0727, timezone_iana: 'Asia/Kolkata' },
  { city: 'Faizabad', state: 'Uttar Pradesh', country: 'India', latitude: 26.7732, longitude: 82.1442, timezone_iana: 'Asia/Kolkata' },
  { city: 'Mirzapur', state: 'Uttar Pradesh', country: 'India', latitude: 25.1337, longitude: 82.5644, timezone_iana: 'Asia/Kolkata' },
  { city: 'Azamgarh', state: 'Uttar Pradesh', country: 'India', latitude: 26.0739, longitude: 83.1859, timezone_iana: 'Asia/Kolkata' },
  { city: 'New Delhi', state: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.2090, timezone_iana: 'Asia/Kolkata' },
  { city: 'Delhi', state: 'Delhi', country: 'India', latitude: 28.7041, longitude: 77.1025, timezone_iana: 'Asia/Kolkata' },
  { city: 'Mumbai', state: 'Maharashtra', country: 'India', latitude: 19.0760, longitude: 72.8777, timezone_iana: 'Asia/Kolkata' },
  { city: 'Varanasi', state: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, timezone_iana: 'Asia/Kolkata' },
  { city: 'Lucknow', state: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, timezone_iana: 'Asia/Kolkata' },
  { city: 'Agra', state: 'Uttar Pradesh', country: 'India', latitude: 27.1767, longitude: 78.0081, timezone_iana: 'Asia/Kolkata' },
  { city: 'Mathura', state: 'Uttar Pradesh', country: 'India', latitude: 27.4924, longitude: 77.6737, timezone_iana: 'Asia/Kolkata' },
  { city: 'Vrindavan', state: 'Uttar Pradesh', country: 'India', latitude: 27.5806, longitude: 77.7006, timezone_iana: 'Asia/Kolkata' },
  { city: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', latitude: 25.4358, longitude: 81.8463, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kanpur', state: 'Uttar Pradesh', country: 'India', latitude: 26.4499, longitude: 80.3319, timezone_iana: 'Asia/Kolkata' },
  { city: 'Noida', state: 'Uttar Pradesh', country: 'India', latitude: 28.5355, longitude: 77.3910, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ghaziabad', state: 'Uttar Pradesh', country: 'India', latitude: 28.6692, longitude: 77.4538, timezone_iana: 'Asia/Kolkata' },
  { city: 'Meerut', state: 'Uttar Pradesh', country: 'India', latitude: 28.9845, longitude: 77.7064, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bareilly', state: 'Uttar Pradesh', country: 'India', latitude: 28.3670, longitude: 79.4304, timezone_iana: 'Asia/Kolkata' },
  { city: 'Moradabad', state: 'Uttar Pradesh', country: 'India', latitude: 28.8386, longitude: 78.7733, timezone_iana: 'Asia/Kolkata' },
  { city: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India', latitude: 26.7606, longitude: 83.3732, timezone_iana: 'Asia/Kolkata' },
  { city: 'Jhansi', state: 'Uttar Pradesh', country: 'India', latitude: 25.4484, longitude: 78.5685, timezone_iana: 'Asia/Kolkata' },
  { city: 'Haridwar', state: 'Uttarakhand', country: 'India', latitude: 29.9457, longitude: 78.1642, timezone_iana: 'Asia/Kolkata' },
  { city: 'Rishikesh', state: 'Uttarakhand', country: 'India', latitude: 30.0869, longitude: 78.2676, timezone_iana: 'Asia/Kolkata' },
  { city: 'Dehradun', state: 'Uttarakhand', country: 'India', latitude: 30.3165, longitude: 78.0322, timezone_iana: 'Asia/Kolkata' },
  { city: 'Jaipur', state: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, timezone_iana: 'Asia/Kolkata' },
  { city: 'Jodhpur', state: 'Rajasthan', country: 'India', latitude: 26.2389, longitude: 73.0243, timezone_iana: 'Asia/Kolkata' },
  { city: 'Udaipur', state: 'Rajasthan', country: 'India', latitude: 24.5854, longitude: 73.7125, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kota', state: 'Rajasthan', country: 'India', latitude: 25.2138, longitude: 75.8648, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ajmer', state: 'Rajasthan', country: 'India', latitude: 26.4499, longitude: 74.6399, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bikaner', state: 'Rajasthan', country: 'India', latitude: 28.0229, longitude: 73.3119, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kolkata', state: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, timezone_iana: 'Asia/Kolkata' },
  { city: 'Chennai', state: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, timezone_iana: 'Asia/Kolkata' },
  { city: 'Coimbatore', state: 'Tamil Nadu', country: 'India', latitude: 11.0168, longitude: 76.9558, timezone_iana: 'Asia/Kolkata' },
  { city: 'Madurai', state: 'Tamil Nadu', country: 'India', latitude: 9.9252, longitude: 78.1198, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bengaluru', state: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, timezone_iana: 'Asia/Kolkata' },
  { city: 'Mysuru', state: 'Karnataka', country: 'India', latitude: 12.2958, longitude: 76.6394, timezone_iana: 'Asia/Kolkata' },
  { city: 'Hyderabad', state: 'Telangana', country: 'India', latitude: 17.3850, longitude: 78.4867, timezone_iana: 'Asia/Kolkata' },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185, timezone_iana: 'Asia/Kolkata' },
  { city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', latitude: 16.5062, longitude: 80.6480, timezone_iana: 'Asia/Kolkata' },
  { city: 'Tirupati', state: 'Andhra Pradesh', country: 'India', latitude: 13.6288, longitude: 79.4192, timezone_iana: 'Asia/Kolkata' },
  { city: 'Pune', state: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, timezone_iana: 'Asia/Kolkata' },
  { city: 'Nagpur', state: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882, timezone_iana: 'Asia/Kolkata' },
  { city: 'Nashik', state: 'Maharashtra', country: 'India', latitude: 19.9975, longitude: 73.7898, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ahmedabad', state: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, timezone_iana: 'Asia/Kolkata' },
  { city: 'Surat', state: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, timezone_iana: 'Asia/Kolkata' },
  { city: 'Vadodara', state: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, timezone_iana: 'Asia/Kolkata' },
  { city: 'Rajkot', state: 'Gujarat', country: 'India', latitude: 22.3039, longitude: 70.8022, timezone_iana: 'Asia/Kolkata' },
  { city: 'Dwarka', state: 'Gujarat', country: 'India', latitude: 22.2442, longitude: 68.9685, timezone_iana: 'Asia/Kolkata' },
  { city: 'Indore', state: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bhopal', state: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ujjain', state: 'Madhya Pradesh', country: 'India', latitude: 23.1765, longitude: 75.7885, timezone_iana: 'Asia/Kolkata' },
  { city: 'Gwalior', state: 'Madhya Pradesh', country: 'India', latitude: 26.2183, longitude: 78.1828, timezone_iana: 'Asia/Kolkata' },
  { city: 'Jabalpur', state: 'Madhya Pradesh', country: 'India', latitude: 23.1815, longitude: 79.9864, timezone_iana: 'Asia/Kolkata' },
  { city: 'Patna', state: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, timezone_iana: 'Asia/Kolkata' },
  { city: 'Gaya', state: 'Bihar', country: 'India', latitude: 24.7914, longitude: 85.0002, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ranchi', state: 'Jharkhand', country: 'India', latitude: 23.3441, longitude: 85.3096, timezone_iana: 'Asia/Kolkata' },
  { city: 'Raipur', state: 'Chhattisgarh', country: 'India', latitude: 21.2514, longitude: 81.6296, timezone_iana: 'Asia/Kolkata' },
  { city: 'Bhubaneswar', state: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, timezone_iana: 'Asia/Kolkata' },
  { city: 'Puri', state: 'Odisha', country: 'India', latitude: 19.8135, longitude: 85.8312, timezone_iana: 'Asia/Kolkata' },
  { city: 'Chandigarh', state: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, timezone_iana: 'Asia/Kolkata' },
  { city: 'Amritsar', state: 'Punjab', country: 'India', latitude: 31.6340, longitude: 74.8723, timezone_iana: 'Asia/Kolkata' },
  { city: 'Ludhiana', state: 'Punjab', country: 'India', latitude: 30.9010, longitude: 75.8573, timezone_iana: 'Asia/Kolkata' },
  { city: 'Gurugram', state: 'Haryana', country: 'India', latitude: 28.4595, longitude: 77.0266, timezone_iana: 'Asia/Kolkata' },
  { city: 'Faridabad', state: 'Haryana', country: 'India', latitude: 28.4089, longitude: 77.3178, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kurukshetra', state: 'Haryana', country: 'India', latitude: 29.9695, longitude: 76.8783, timezone_iana: 'Asia/Kolkata' },
  { city: 'Shimla', state: 'Himachal Pradesh', country: 'India', latitude: 31.1048, longitude: 77.1734, timezone_iana: 'Asia/Kolkata' },
  { city: 'Jammu', state: 'Jammu & Kashmir', country: 'India', latitude: 32.7266, longitude: 74.8570, timezone_iana: 'Asia/Kolkata' },
  { city: 'Srinagar', state: 'Jammu & Kashmir', country: 'India', latitude: 34.0837, longitude: 74.7973, timezone_iana: 'Asia/Kolkata' },
  { city: 'Guwahati', state: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kochi', state: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, timezone_iana: 'Asia/Kolkata' },
  { city: 'Thiruvananthapuram', state: 'Kerala', country: 'India', latitude: 8.5241, longitude: 76.9366, timezone_iana: 'Asia/Kolkata' },
  { city: 'Panaji', state: 'Goa', country: 'India', latitude: 15.4909, longitude: 73.8278, timezone_iana: 'Asia/Kolkata' },
  { city: 'Kathmandu', state: 'Bagmati', country: 'Nepal', latitude: 27.7172, longitude: 85.3240, timezone_iana: 'Asia/Kathmandu' },
  { city: 'London', state: 'England', country: 'UK', latitude: 51.5074, longitude: -0.1278, timezone_iana: 'Europe/London' },
  { city: 'New York', state: 'New York', country: 'USA', latitude: 40.7128, longitude: -74.0060, timezone_iana: 'America/New_York' },
  { city: 'Los Angeles', state: 'California', country: 'USA', latitude: 34.0522, longitude: -118.2437, timezone_iana: 'America/Los_Angeles' },
  { city: 'Chicago', state: 'Illinois', country: 'USA', latitude: 41.8781, longitude: -87.6298, timezone_iana: 'America/Chicago' },
  { city: 'Toronto', state: 'Ontario', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezone_iana: 'America/Toronto' },
  { city: 'Dubai', state: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezone_iana: 'Asia/Dubai' },
  { city: 'Singapore', state: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezone_iana: 'Asia/Singapore' },
  { city: 'Sydney', state: 'NSW', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezone_iana: 'Australia/Sydney' }
];

export function searchCities(query: string, limit = 12): CityRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES_DB.slice(0, limit);
  const starts = CITIES_DB.filter((c) => c.city.toLowerCase().startsWith(q));
  const includes = CITIES_DB.filter(
    (c) => !c.city.toLowerCase().startsWith(q) && `${c.city} ${c.state} ${c.country}`.toLowerCase().includes(q)
  );
  return [...starts, ...includes].slice(0, limit);
}

export function resolveCity(cityName?: string): CityRecord {
  const q = (cityName || '').trim().toLowerCase();
  if (!q) return CITIES_DB[0];
  const exact = CITIES_DB.find((c) => c.city.toLowerCase() === q);
  if (exact) return exact;
  const partial = CITIES_DB.find((c) => q.includes(c.city.toLowerCase()) || c.city.toLowerCase().startsWith(q));
  return partial || CITIES_DB[0];
}

function inferTimezone(country: string, lon: number): string {
  const c = country.toLowerCase();
  if (c.includes('india')) return 'Asia/Kolkata';
  if (c.includes('nepal')) return 'Asia/Kathmandu';
  if (c.includes('united kingdom') || c === 'uk') return 'Europe/London';
  if (c.includes('united arab emirates') || c === 'uae') return 'Asia/Dubai';
  if (c.includes('singapore')) return 'Asia/Singapore';
  const offsetHours = Math.round(lon / 15);
  if (offsetHours === 0) return 'UTC';
  return offsetHours > 0 ? `Etc/GMT-${offsetHours}` : `Etc/GMT+${Math.abs(offsetHours)}`;
}

async function geocodeNominatim(query: string, limit = 6): Promise<CityRecord[]> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=${limit}&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ShivAstroGroup/1.0 (https://www.myshivastrogruop.in)' },
      signal: AbortSignal.timeout(3500)
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      display_name?: string;
      lat: string;
      lon: string;
      address?: { city?: string; town?: string; village?: string; state?: string; country?: string };
    }>;
    return rows.map((r) => {
      const city = r.address?.city || r.address?.town || r.address?.village || (r.display_name || query).split(',')[0].trim();
      const state = r.address?.state || '';
      const country = r.address?.country || 'India';
      const latitude = Number(r.lat);
      const longitude = Number(r.lon);
      return {
        city,
        state,
        country,
        latitude,
        longitude,
        timezone_iana: inferTimezone(country, longitude)
      };
    });
  } catch {
    return [];
  }
}

export async function searchCitiesAsync(query: string, limit = 12): Promise<CityRecord[]> {
  const local = searchCities(query, limit);
  if (local.length >= 3 || query.trim().length < 3) return local;
  const remote = await geocodeNominatim(query, limit - local.length);
  const seen = new Set(local.map((c) => `${c.city.toLowerCase()}-${c.state.toLowerCase()}`));
  const merged = [...local];
  for (const r of remote) {
    const key = `${r.city.toLowerCase()}-${r.state.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(r);
    }
  }
  return merged;
}

export async function resolveCityAsync(cityName?: string): Promise<CityRecord> {
  const q = (cityName || '').trim().toLowerCase();
  if (!q) return CITIES_DB[0];
  const exact = CITIES_DB.find((c) => c.city.toLowerCase() === q);
  if (exact) return exact;
  const partial = CITIES_DB.find((c) => q.includes(c.city.toLowerCase()) || c.city.toLowerCase().startsWith(q));
  if (partial) return partial;
  const remote = await geocodeNominatim(cityName || '', 1);
  return remote[0] || CITIES_DB[0];
}
