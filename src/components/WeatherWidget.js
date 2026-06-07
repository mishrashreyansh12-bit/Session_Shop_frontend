import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const CITIES = [
  { name: 'New Delhi', state: 'Delhi', lat: 28.6139, lon: 77.2090, mockTemp: 42, mockWeather: 'Sunny', mockIcon: '☀️', season: 'summer', score: 95, tagline: 'Extreme Heat Protection Needed' },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lon: 72.8777, mockTemp: 28, mockWeather: 'Heavy Rain', mockIcon: '🌧️', season: 'rainy', score: 88, tagline: 'Humidity & Frizz Defense Active' },
  { name: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.0837, lon: 74.7973, mockTemp: 12, mockWeather: 'Chilly & Snowy', mockIcon: '❄️', season: 'winter', score: 92, tagline: 'Deep Barrier Repair Required' },
  { name: 'Bangalore', state: 'Karnataka', lat: 12.9716, lon: 77.5946, mockTemp: 24, mockWeather: 'Partly Cloudy', mockIcon: '⛅', season: 'summer', score: 75, tagline: 'Standard Hydration & UV Cover' },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639, mockTemp: 33, mockWeather: 'Thunderstorm', mockIcon: '⛈️', season: 'rainy', score: 90, tagline: 'Anti-Acne & Sweat Protection' }
];

const WeatherWidget = ({ products, onProductClick, onAddToCart }) => {
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const [weatherData, setWeatherData] = useState({
    temp: 42,
    condition: 'Sunny',
    icon: '☀️',
    score: 95,
    season: 'summer',
    tagline: 'Extreme Heat Protection Needed'
  });
  const [loading, setLoading] = useState(false);
  const [locationDetected, setLocationDetected] = useState(false);

  const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

  const fetchWeather = async (cityObj) => {
    setLoading(true);
    if (API_KEY) {
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${cityObj.lat}&lon=${cityObj.lon}&units=metric&appid=${API_KEY}`;
        const { data } = await axios.get(url);
        const temp = Math.round(data.main.temp);
        const weatherId = data.weather[0].id;
        const mainWeather = data.weather[0].main;
        
        let season = 'summer';
        let icon = '☀️';
        let score = 70;
        let tagline = 'Standard Protective Care';

        if (weatherId >= 200 && weatherId < 600) {
          season = 'rainy';
          icon = '🌧️';
          score = 85 + Math.floor(Math.random() * 10);
          tagline = 'Humidity & Moisture Defense Active';
        } else if (temp <= 18) {
          season = 'winter';
          icon = '❄️';
          score = 88 + Math.floor(Math.random() * 10);
          tagline = 'Deep Lipid Barrier Hydration';
        } else if (temp > 32) {
          season = 'summer';
          icon = '☀️';
          score = 92 + Math.floor(Math.random() * 7);
          tagline = 'High UV Shielding & Cooling Needed';
        }

        setWeatherData({
          temp,
          condition: mainWeather,
          icon,
          score,
          season,
          tagline
        });
      } catch (err) {
        console.error('Weather API failed, using simulator fallback', err);
        applyFallback(cityObj);
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        applyFallback(cityObj);
        setLoading(false);
      }, 400);
    }
  };

  const applyFallback = (cityObj) => {
    setWeatherData({
      temp: cityObj.mockTemp,
      condition: cityObj.mockWeather,
      icon: cityObj.mockIcon,
      score: cityObj.score,
      season: cityObj.season,
      tagline: cityObj.tagline
    });
  };

  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity]);

  const handleGPSDetect = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocationDetected(true);
        let minDistance = Infinity;
        let closest = CITIES[0];
        CITIES.forEach(c => {
          const dist = Math.sqrt(Math.pow(c.lat - latitude, 2) + Math.pow(c.lon - longitude, 2));
          if (dist < minDistance) {
            minDistance = dist;
            closest = c;
          }
        });
        setSelectedCity(closest);
      },
      (err) => {
        console.log('Location access denied.');
      }
    );
  };

  const recommendedProducts = React.useMemo(() => {
    if (!products || products.length === 0) return [];
    
    let seasonal = products.filter(p => p.season && p.season.includes(weatherData.season));
    
    if (weatherData.season === 'summer') {
      seasonal = seasonal.filter(p => 
        p.category?.toLowerCase().includes('sun') || 
        p.subcategory?.toLowerCase().includes('wash') ||
        p.tags?.includes('aloe') ||
        p.tags?.includes('vitamin c')
      );
    } else if (weatherData.season === 'rainy') {
      seasonal = seasonal.filter(p => 
        p.concerns?.includes('Frizz') || 
        p.concerns?.includes('Rashes') ||
        p.tags?.includes('tea tree') ||
        p.tags?.includes('charcoal')
      );
    } else if (weatherData.season === 'winter') {
      seasonal = seasonal.filter(p => 
        p.concerns?.includes('Dryness') || 
        p.subcategory?.toLowerCase().includes('cream') ||
        p.subcategory?.toLowerCase().includes('lotion') ||
        p.subcategory?.toLowerCase().includes('oil')
      );
    }
    
    return [...seasonal].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
  }, [products, weatherData]);

  return (
    <div className="luxury-card border border-[rgba(201,168,76,0.25)] bg-[#0D0B08]/90 text-white rounded-[32px] p-8 md:p-10 shadow-2xl relative overflow-hidden max-w-[1400px] mx-auto my-12">
      <div className="absolute -right-20 -top-20 w-60 h-60 rounded-full blur-[90px] bg-[rgba(201,168,76,0.1)] pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-48 h-48 rounded-full blur-[80px] bg-[rgba(201,168,76,0.06)] pointer-events-none" />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A84C] mb-1">
                Live Seasonal Dashboard
              </p>
              <h2 className="text-3xl font-bold tracking-tight font-serif">
                Climate Adaptation
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={handleGPSDetect} 
                className={`p-2 rounded-full border transition-all text-xs ${locationDetected ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]' : 'border-white/10 hover:border-[#C9A84C]/50 text-white/60'}`}
                title="Detect Current Location"
              >
                📍
              </button>
              <select
                value={selectedCity.name}
                onChange={(e) => setSelectedCity(CITIES.find(c => c.name === e.target.value))}
                className="bg-black/50 border border-white/10 rounded-full px-4.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C9A84C] transition-colors cursor-pointer text-white"
              >
                {CITIES.map(c => (
                  <option key={c.name} value={c.name} className="bg-slate-900">{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="gold-line" />
          
          <div className="flex items-center gap-8 py-2">
            <div className="flex items-center gap-4">
              <span className="text-6xl select-none">{weatherData.icon}</span>
              <div>
                <span className="text-5xl font-black">{loading ? '...' : `${weatherData.temp}°C`}</span>
                <p className="text-xs text-white/50 tracking-wider font-semibold uppercase mt-0.5">{weatherData.condition}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 border-l border-white/10 pl-8">
              <div className="relative flex items-center justify-center">
                <svg className="w-16 h-16">
                  <circle className="text-white/5" strokeWidth="4" stroke="currentColor" fill="transparent" r="28" cx="32" cy="32" />
                  <circle 
                    className="text-[#C9A84C]" 
                    strokeWidth="4" 
                    strokeDasharray={175} 
                    strokeDashoffset={175 - (175 * weatherData.score) / 100} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="28" 
                    cx="32" 
                    cy="32" 
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                  />
                </svg>
                <span className="absolute text-sm font-black text-white">{weatherData.score}%</span>
              </div>
              <div>
                <p className="text-xs font-bold text-[#C9A84C] tracking-widest uppercase">Climate Index</p>
                <p className="text-[10px] text-white/45 mt-0.5 font-light leading-snug">Risk Index & UV Exposure</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 flex items-center gap-4 relative overflow-hidden">
            <span className="text-2xl animate-pulse">💡</span>
            <div>
              <h4 className="text-xs font-bold text-[#C9A84C] uppercase tracking-wider">{weatherData.tagline}</h4>
              <p className="text-[11px] text-white/60 mt-1 font-light leading-relaxed">
                {weatherData.season === 'summer' && "High ambient temperature triggers excess sebum. Gel formulas keep skin matte & protected."}
                {weatherData.season === 'rainy' && "Elevated humidity and damp air attract fungus and cause frizzy hair. Clarifying formulas keep roots dry."}
                {weatherData.season === 'winter' && "Dry cold winds crack the skin barrier. Rich butters and essential oils provide locking lipid barriers."}
              </p>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-bold tracking-widest text-[#C9A84C] uppercase">
            Recommended Products For {selectedCity.name} Today:
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <AnimatePresence mode="wait">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-44 bg-white/5 border border-white/5 rounded-2xl animate-pulse" />
                ))
              ) : (
                recommendedProducts.map((p, idx) => (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => onProductClick && onProductClick(p)}
                    className="group cursor-pointer bg-white/5 border border-white/8 hover:border-[#C9A84C]/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="relative h-28 overflow-hidden">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      {p.premium && (
                        <div className="absolute top-2 left-2 rounded-full bg-[#C9A84C] text-black px-2 py-0.5 text-[8px] font-black uppercase tracking-wider">
                          Premium
                        </div>
                      )}
                    </div>
                    
                    <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#C9A84C] truncate">{p.brand}</h4>
                        <h3 className="text-xs font-semibold text-white/95 line-clamp-1 group-hover:text-[#C9A84C] transition-colors mt-0.5">{p.name}</h3>
                      </div>
                      
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-white">₹{p.price}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart && onAddToCart(p, e);
                          }}
                          className="bg-[#C9A84C] hover:bg-[#E8C97A] text-black rounded-full p-1.5 transition-colors"
                          title="Add to Cart"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
