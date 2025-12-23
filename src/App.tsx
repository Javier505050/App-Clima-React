import { useState } from 'react'
import './App.css'

// 1. Interfaz para que TypeScript entienda los datos del clima
interface ClimaDatos {
  name: string;
  sys: {
    country: string;
  };
  main: {
    temp: number;
    humidity: number;
  };
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  }[];
  wind: {
    speed: number;
  };
}

function App() {
  const [ciudad, setCiudad] = useState('')
  const [clima, setClima] = useState<ClimaDatos | null>(null)
  const [error, setError] = useState<string | null>(null)

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  // 2. Función para cambiar el fondo según el clima (ahora tipada y segura)
  const getFondo = () => {
    if (!clima) return { background: '#1a1a2e' };

    const condicion = clima.weather[0].main;

    switch (condicion) {
      case 'Clear':
        return { background: 'linear-gradient(180deg, #f7b733, #fc4a1a)' }; // Soleado
      case 'Clouds':
        return { background: 'linear-gradient(180deg, #5D6D7E, #2C3E50)' }; // Nublado
      case 'Rain':
      case 'Drizzle':
      case 'Thunderstorm':
        return { background: 'linear-gradient(180deg, #203A43, #2C5364)' }; // Lluvia
      case 'Snow':
        return { background: 'linear-gradient(180deg, #83a4d4, #b6fbff)' }; // Nieve
      default:
        return { background: '#1a1a2e' };
    }
  }

  const buscarClima = async () => {
    if (!ciudad) return
    setError(null)

    try {
      const respuesta = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${ciudad}&appid=${API_KEY}&units=metric&lang=es`
      )
      const datos = await respuesta.json()

      if (!respuesta.ok) {
        setError("Ciudad no encontrada")
        setClima(null)
        return
      }

      setClima(datos)
    } catch (err) {
      setError("Error de conexión")
      setClima(null)
    }
  }

  return (
    // Aplicamos el estilo dinámico aquí
    <div className="App" style={getFondo()}>
      <div className="container">
        <h1>App del Clima</h1>

        <div className="buscador">
          <input
            type="text"
            placeholder="Ej: Curicó, CL"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
          />
          <button onClick={buscarClima}>Buscar</button>
        </div>

        {error && <p className="error-msg">{error}</p>}

        {clima && (
          <div className="card-clima">
            <h2>{clima.name}, {clima.sys?.country}</h2>

            <div className="icono-contenedor">
              <img
                src={`https://openweathermap.org/img/wn/${clima.weather[0].icon}@4x.png`}
                alt="clima-icon"
              />
            </div>

            <div className="temp-main">
              <span className="numero">{Math.round(clima.main.temp)}</span>
              <span className="grado">°C</span>
            </div>

            <p className="descripcion">{clima.weather[0].description}</p>

            <div className="detalles">
              <div className="dato">
                <span>Humedad</span>
                <strong>{clima.main.humidity}%</strong>
              </div>
              <div className="dato">
                <span>Viento</span>
                <strong>{clima.wind.speed} m/s</strong>
              </div>
            </div>
          </div>
        )}

        {!clima && !error && (
          <p className="instrucciones">Escribe una ciudad para ver el reporte</p>
        )}
      </div>
    </div>
  )
}

export default App