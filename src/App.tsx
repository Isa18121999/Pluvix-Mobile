import { useEffect, useMemo, useState } from 'react';
import { Bell, CloudRain, MapPin, Menu, ShieldAlert, Waves, X, CheckCheck, Settings, ChevronRight } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, type PushNotificationSchema, type Token } from '@capacitor/push-notifications';

type Tab = 'resumen' | 'mapa' | 'alertas';
type Risk = 'PELIGRO' | 'PRECAUCIÓN' | 'INFORMATIVA';
type Notice = { id: string; title: string; body: string; department: string; risk: Risk; createdAt: string; read: boolean };
const departments = ['Todo el Perú', 'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'];
const API_URL = import.meta.env.VITE_API_URL ?? '';

function makeNotice(data: Partial<Notice>): Notice {
  return { id: data.id ?? crypto.randomUUID(), title: data.title ?? 'Aviso Pluvix', body: data.body ?? 'Hay una nueva actualización meteorológica.', department: data.department ?? 'Perú', risk: data.risk ?? 'INFORMATIVA', createdAt: data.createdAt ?? new Date().toISOString(), read: false };
}

export default function App() {
  const [tab, setTab] = useState<Tab>('resumen');
  const [department, setDepartment] = useState('Todo el Perú');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [pushStatus, setPushStatus] = useState('Notificaciones sin configurar');
  const [pushBusy, setPushBusy] = useState(false);
  const [popup, setPopup] = useState<Notice | null>(null);
  const unread = notices.filter(n => !n.read).length;
  const visibleNotices = useMemo(() => notices.filter(n => department === 'Todo el Perú' || n.department === department), [notices, department]);

  useEffect(() => {
    let active = true;
    const listeners: Array<{ remove: () => Promise<void> }> = [];
    const setup = async () => {
      if (!Capacitor.isNativePlatform()) {
        setPushStatus('Vista web: push Android disponible al instalar la APK');
        return;
      }
      try {
        listeners.push(await PushNotifications.addListener('registration', async (token: Token) => {
          if (!active) return;
          setPushStatus('Dispositivo registrado');
          if (API_URL) {
            try {
              await fetch(`${API_URL.replace(/\/$/, '')}/dispositivos/registrar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token.value, platform: Capacitor.getPlatform(), department }) });
            } catch { setPushStatus('Token obtenido; falta conectar el servicio de registro'); }
          } else setPushStatus('Token obtenido; falta configurar VITE_API_URL y el endpoint de registro');
        }));
        listeners.push(await PushNotifications.addListener('registrationError', () => setPushStatus('No se pudo registrar el dispositivo')));
        listeners.push(await PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
          const n = makeNotice({ title: notification.title ?? 'Alerta Pluvix', body: notification.body ?? 'Nueva alerta meteorológica', department: String(notification.data?.department ?? 'Perú'), risk: (notification.data?.risk as Risk) ?? 'INFORMATIVA' });
          setNotices(prev => [n, ...prev]);
          setPopup(n);
        }));
        listeners.push(await PushNotifications.addListener('pushNotificationActionPerformed', action => {
          const id = String(action.notification.data?.noticeId ?? '');
          if (id) setNotices(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
          setTab('alertas');
        }));
      } catch { setPushStatus('Error al inicializar notificaciones'); }
    };
    void setup();
    return () => { active = false; listeners.forEach(listener => void listener.remove()); };
  }, [department]);

  const enablePush = async () => {
    setPushBusy(true);
    try {
      if (!Capacitor.isNativePlatform()) {
        if (!('Notification' in window)) { setPushStatus('Este navegador no admite notificaciones'); return; }
        const permission = await Notification.requestPermission();
        setPushStatus(permission === 'granted' ? 'Permiso web concedido (prueba local)' : 'Permiso de notificaciones no concedido');
        if (permission === 'granted') new Notification('Pluvix', { body: 'Las notificaciones del navegador están habilitadas.' });
        return;
      }
      let permission = await PushNotifications.checkPermissions();
      if (permission.receive !== 'granted') permission = await PushNotifications.requestPermissions();
      if (permission.receive !== 'granted') { setPushStatus('Permiso de notificaciones denegado'); return; }
      await PushNotifications.register();
      setPushStatus('Solicitando registro seguro del dispositivo…');
    } catch { setPushStatus('No se pudo activar. Revisa Firebase y los permisos Android.'); }
    finally { setPushBusy(false); }
  };

  const markAllRead = () => setNotices(prev => prev.map(n => ({ ...n, read: true })));
  const addDemo = (risk: Risk) => {
    const n = makeNotice({ title: risk === 'PELIGRO' ? 'Alerta de peligro por lluvias' : risk === 'PRECAUCIÓN' ? 'Precaución por lluvias' : 'Actualización meteorológica', body: risk === 'PELIGRO' ? 'Se superó el umbral de peligro. Aléjate de ríos y quebradas y sigue a las autoridades.' : 'Se detectó una condición que requiere atención. Mantente informado por canales oficiales.', department: department === 'Todo el Perú' ? 'Piura' : department, risk });
    setNotices(prev => [n, ...prev]); setPopup(n);
  };

  return (
    <div className="app-shell">
      <header className="topbar"><div className="brand-mark"><CloudRain size={23} /></div><div className="brand-copy"><strong>PLUVIX</strong><span>Alerta temprana · Perú</span></div><button className="icon-button" aria-label="Abrir alertas" onClick={() => setTab('alertas')}><Bell />{unread > 0 && <i className="notification-count">{unread}</i>}</button></header>
      <main className="content">
        <section className="welcome"><p className="eyebrow">MONITOREO DE LLUVIAS</p><h1>Prevención a tiempo,<br /><span>comunidades seguras.</span></h1><p className="muted">Consulta las condiciones de lluvia y mantente alerta ante posibles riesgos.</p></section>
        <section className="location-card"><div className="location-title"><MapPin size={17} /><span>Departamento de interés</span></div><select value={department} onChange={e => setDepartment(e.target.value)} aria-label="Seleccionar departamento">{departments.map(item => <option key={item}>{item}</option>)}</select><div className="data-note">La selección se aplicará a las alertas cuando se conecte el backend.</div></section>
        <section className="risk-card"><div className="risk-heading"><span className="status-dot" /> ESTADO DEL MONITOREO</div><div className="risk-main"><div><p className="muted small">Nivel de riesgo actual</p><h2>Esperando datos</h2></div><div className="risk-icon"><ShieldAlert size={28} /></div></div><p className="risk-foot">La fuente meteorológica aún no está conectada a esta app móvil.</p></section>
        <div className="section-heading"><h3>Accesos rápidos</h3><span>PLUVIX MÓVIL</span></div>
        <div className="quick-grid"><button className="quick-card" onClick={() => setTab('mapa')}><span className="quick-icon blue"><MapPin /></span><strong>Mapa de lluvia</strong><small>Explorar departamentos</small></button><button className="quick-card" onClick={() => setTab('alertas')}><span className="quick-icon amber"><Bell /></span><strong>Mis alertas {unread > 0 ? `(${unread})` : ''}</strong><small>Centro de notificaciones</small></button></div>
        {tab === 'alertas' && <section className="settings-card"><div className="section-title"><h3><Bell size={18} /> Centro de notificaciones</h3><button className="text-button" onClick={markAllRead}>Marcar leídas</button></div><p className="muted">Estado: {pushStatus}</p><button className="toggle active" onClick={enablePush} disabled={pushBusy}>{pushBusy ? 'Activando…' : 'Activar notificaciones'}</button><div className="demo-row"><span>Pruebas de interfaz (no son alertas reales)</span><div><button onClick={() => addDemo('PRECAUCIÓN')}>Probar precaución</button><button onClick={() => addDemo('PELIGRO')}>Probar peligro</button></div></div>{visibleNotices.length === 0 ? <p className="empty-state">Todavía no tienes notificaciones.</p> : visibleNotices.map(n => <article className={`notice-row ${n.risk.toLowerCase()}`} key={n.id}><span className="notice-symbol"><ShieldAlert size={18}/></span><div className="notice-copy"><strong>{n.title}</strong><p>{n.body}</p><small>{n.department} · {new Date(n.createdAt).toLocaleString('es-PE')}</small></div><button aria-label="Marcar como leída" onClick={() => setNotices(prev => prev.map(x => x.id === n.id ? {...x, read:true} : x))}>{n.read ? <CheckCheck size={17}/> : <ChevronRight size={17}/>}</button></article>)}</section>}
        {tab === 'mapa' && <section className="settings-card"><h3><Waves size={18} /> Mapa de monitoreo</h3><p className="muted">El mapa interactivo y las estaciones se incorporarán al conectar la fuente meteorológica de Pluvix.</p></section>}
        <section className="notice"><ShieldAlert size={19} /><p><strong>Ante una emergencia</strong><br />Sigue las indicaciones de las autoridades locales y no cruces ríos o quebradas con caudal elevado.</p></section>
      </main>
      <nav className="bottom-nav" aria-label="Navegación principal"><button className={tab === 'resumen' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('resumen')}><CloudRain /><span>Resumen</span></button><button className={tab === 'mapa' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('mapa')}><MapPin /><span>Mapa</span></button><button className={tab === 'alertas' ? 'nav-item selected' : 'nav-item'} onClick={() => setTab('alertas')}><Bell /><span>Alertas{unread > 0 ? ` · ${unread}` : ''}</span></button></nav>
      {popup && <div className="popup-backdrop" role="presentation" onClick={() => setPopup(null)}><section className={`alert-popup ${popup.risk.toLowerCase()}`} role="alertdialog" aria-modal="true" aria-labelledby="popup-title" onClick={e => e.stopPropagation()}><button className="popup-close" onClick={() => setPopup(null)} aria-label="Cerrar"><X /></button><div className="popup-icon"><ShieldAlert size={27}/></div><span className="popup-level">{popup.risk}</span><h2 id="popup-title">{popup.title}</h2><p>{popup.body}</p><strong>{popup.department}</strong><button className="popup-action" onClick={() => { setPopup(null); setTab('alertas'); }}>Ver centro de alertas</button><small>Verifica siempre los avisos oficiales de las autoridades.</small></section></div>}
    </div>
  );
}
