import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Filet de sécurité : au lieu d'un écran blanc, on affiche l'erreur (et on la note au journal du serveur).
const reported = new Set();
export function reportError(err, where) {
  try {
    const message = String((err && (err.message || err.reason && err.reason.message)) || err || "Erreur inconnue");
    if (reported.has(message)) return; reported.add(message);
    fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin",
      body: JSON.stringify({ action: "clientError", message: (where ? where + " · " : "") + message, stack: String((err && err.stack) || ""), page: location.pathname + location.search, version: (document.querySelector('script[type=module]') || {}).src || "" }) }).catch(() => {});
  } catch (e) {}
}
function resetApp() {
  try { Object.keys(localStorage).filter((k) => /^vhb/i.test(k)).forEach((k) => { if (!/session|token/i.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  try { sessionStorage.clear(); } catch (e) {}
  location.reload();
}
function Oops({ error }) {
  return <div style={{ fontFamily: "-apple-system, system-ui, sans-serif", padding: "calc(30px + env(safe-area-inset-top)) 20px 30px", maxWidth: 520, margin: "0 auto", color: "#16181D" }}>
    <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Oups, l'appli a rencontré un problème</div>
    <div style={{ fontSize: 15, lineHeight: 1.5, color: "#3A3F47", marginBottom: 16 }}>Touche « Recharger ». Si ça recommence, touche « Réinitialiser l'appli » (tes données ne sont pas perdues). Le problème a été signalé automatiquement.</div>
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
      <button onClick={() => location.reload()} style={{ minHeight: 48, padding: "0 20px", borderRadius: 14, border: "none", background: "#D93B30", color: "#fff", fontSize: 16, fontWeight: 800 }}>Recharger</button>
      <button onClick={resetApp} style={{ minHeight: 48, padding: "0 20px", borderRadius: 14, border: "1px solid #C9CDD3", background: "#fff", color: "#16181D", fontSize: 16, fontWeight: 700 }}>Réinitialiser l'appli</button>
    </div>
    <div style={{ fontSize: 12, color: "#6B7079", wordBreak: "break-word" }}>Détail : {String((error && error.message) || error)}</div>
  </div>;
}
class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { reportError({ message: error && error.message, stack: ((error && error.stack) || "") + "\n" + ((info && info.componentStack) || "") }, "rendu"); }
  render() { return this.state.error ? <Oops error={this.state.error} /> : this.props.children; }
}
window.addEventListener("error", (e) => reportError(e.error || e.message, "global"));
window.addEventListener("unhandledrejection", (e) => { const r = e.reason; if (r && (r.status || /session|réseau|network|fetch/i.test(String(r.message || "")))) return; reportError(r, "promesse"); });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Boundary><App /></Boundary>
  </React.StrictMode>,
)
