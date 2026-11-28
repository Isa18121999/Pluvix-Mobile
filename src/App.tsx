import { useState } from 'react';
import { Bell, CloudRain, MapPin, Menu, ShieldAlert, Waves } from 'lucide-react';

type Tab = 'resumen' | 'mapa' | 'alertas';

const departments = ['Piura', 'Tumbes', 'Lambayeque', 'La Libertad', 'Lima'];

export default function App() {
  const [tab, setTab] = useState<Tab>('resumen');
  const [department, setDepartment] = useState('Piura');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark"><CloudRain size={23} /></div>
        <div className="brand-copy"><strong>PLUVIX</strong><span>Alerta temprana · Perú</span></div>
        <button className="icon-button" aria-label="Abrir menú"><Menu /></button>
      </header>

      <main className="content">
        <section className="welcome">
          <p className="eyebrow">MONITOREO DE LLUVIAS</p>
          <h1>Prevención a tiempo,<br /><span>comunidades seguras.</span></h1>
          <p className="muted">Consulta las condiciones de lluvia y mantente alerta ante posibles riesgos.</p>
        </section>

        <section className="location-card">
          <div className="location-title"><MapPin size={17} /><span>Departamento seleccionado</span></div>
          <select value={department} onChange={e => setDepartment(e.target.value)} aria-label="Seleccionar departamento">
            {departments.map(item => <option key={item}>{item}</option>)}
          </select>
          <div className="data-note">Los datos meteorológicos se conectarán en la siguiente fase.</div>
        </section>

        <section className="risk-card">
          <div className="risk-heading"><span className="status-dot" /> ESTADO DEL MONITOREO</div>
          <div className="risk-main"><div><p className="muted small">Nivel de riesgo actual</p><h2>Sin datos</h2></div><div className="risk-icon"><ShieldAlert size={28} /></div></div>
          <p className="risk-foot">Aún no hay una lectura meteorológica conectada para {department}.</p>
        </section>

        <div className="section-heading"><h3>Accesos rápidos</h3><span>PLUVIX MÓVIL</span></div>
        <div className="quick-grid">
          <button className="quick-card" onClick={() => setTab('mapa')}><span className="quick-icon blue"><MapPin /></span><strong>Mapa de lluvia</strong><small>Explorar departamentos</small></button>
          <button className="quick-card" onClick={() => setTab('alertas')}><span className="quick-icon amber"><Bell /></span><strong>Mis alertas</strong><small>Configurar avisos</small></button>
        </div>

        {tab === 'alertas' && <section className="settings-card">
          <h3><Bell size={18} /> Notificaciones</h3>
          <p className="muted">Activa esta preferencia para habilitar la configuración de avisos cuando se integre Firebase Cloud Messaging.</p>
          <button className={notificationsEnabled ? 'toggle active' : 'toggle'} onClick={() => setNotificationsEnabled(v => !v)} aria-pressed={notificationsEnabled}>{notificationsEnabled ? 'Preferencia activada' : 'Activar preferencia'}</button>
          <p className="small muted">Esto todavía no registra el dispositivo ni envía notificaciones push.</p>
        </section>}

        {tab === 'mapa' && <section className="settings-card"><h3><Waves size={18} /> Mapa de monitoreo</h3><p className="muted">El mapa interactivo y las estaciones se incorporarán al conectar la fuente meteorológica.</p></section>}

        <section className="notice"><ShieldAlert size={19} /><p><strong>Ante una emergencia</strong><br />Sigue las indicaciones de las autoridades locales y no cruces ríos o quebradas con caudal elevado.</p></section>
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={tab === 'resumen' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('resumen')}><CloudRain /><span>Resumen</span></button>
        <button className={tab === 'mapa' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('mapa')}><MapPin /><span>Mapa</span></button>
        <button className={tab === 'alertas' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('alertas')}><Bell /><span>Alertas</span></button>
      </nav>
    </div>
  );
}