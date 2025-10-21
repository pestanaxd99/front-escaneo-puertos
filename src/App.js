// src/App.js

import React, { useState } from 'react';
import './App.css';

// Mapa de iconos SVG para los servicios
const serviceIcons = {
  HTTP: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  HTTPS: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  SSH: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>,
  FTP: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  SMTP: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
  DNS: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  DEFAULT: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
};

function App() {
  const [target, setTarget] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleScan = async () => {
    if (!target.trim()) {
      setError('Por favor, introduce un objetivo válido.');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(`http://localhost:5000/api/scan?target=${encodeURIComponent(target)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error en el servidor');
      }

      const data = await response.json();
      setResults(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener el icono correcto
  const getServiceIcon = (serviceName) => {
    return serviceIcons[serviceName] || serviceIcons.DEFAULT;
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🔍 Escáner de Puertos</h1>
        <p>Una herramienta simple para analizar la superficie de ataque de un host.</p>
      </header>

      <main className="main-content">
        <section className="scan-section">
          <div className="input-container">
            <div className="input-wrapper">
              <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="IP o Dominio (ej. scanme.nmap.org)"
                className="scan-input"
                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
              />
            </div>
            <button onClick={handleScan} disabled={loading} className="scan-button">
              {loading ? 'Escaneando...' : 'Escanear'}
            </button>
          </div>
          <p className="disclaimer">
            <strong>ADVERTENCIA:</strong> Usa esta herramienta de forma responsable y solo en objetivos para los que tengas permiso.
          </p>
        </section>

        <section className="results-section">
          {loading && <div className="spinner"></div>}
          
          {error && (
            <div className="message-box error">
              <h3>❌ Error</h3>
              <p>{error}</p>
            </div>
          )}

          {results && (
            <div className="results-card">
              <h2>Resultados para: <span>{results.target}</span></h2>
              <p className="scan-info">Puertos escaneados: {results.scannedPorts.join(', ')}</p>
              
              <div className="ports-grid">
                {results.openPorts.length > 0 ? (
                  results.openPorts.map(port => (
                    <div key={port.port} className="port-card open">
                      <div className="port-icon">
                        {getServiceIcon(port.service)}
                      </div>
                      <div className="port-info">
                        <h3>{port.port}</h3>
                        <p>{port.service}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="message-box success">
                    <h3>🔒 Todo Seguro</h3>
                    <p>No se encontraron puertos abiertos comunes.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;