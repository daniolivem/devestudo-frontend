import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="auth-page">
      <section className="auth-card auth-card--compact not-found-card">
        <h1 className="auth-title">404 — Página não encontrada</h1>
        <p className="auth-subtitle">O endereço pode estar incorreto ou a página não existe.</p>
        <Link className="btn btn--primary" to="/">
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
