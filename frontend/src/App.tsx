import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="auth-container">
        <div className="auth-card">
          <h1>🔐 Auth Service</h1>
          <p>Production-grade MERN Authentication Microservice</p>
          <div style={{ marginTop: '2rem' }}>
            <p><strong>✅ Backend:</strong> Running on port 4000</p>
            <p><strong>⚛️ Frontend:</strong> React App Loaded</p>
            <p><strong>🛡️ Security:</strong> JWT + bcrypt + Rate Limiting</p>
            <p><strong>🏗️ Architecture:</strong> Multi-tenant SaaS Ready</p>
          </div>
          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '4px' }}>
            <h3>Available Endpoints:</h3>
            <ul style={{ textAlign: 'left', margin: '1rem 0' }}>
              <li>GET /health - Health check</li>
              <li>POST /api/auth/register - Register</li>
              <li>POST /api/auth/login - Login</li>
              <li>GET /api/auth/me - Profile</li>
            </ul>
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;
