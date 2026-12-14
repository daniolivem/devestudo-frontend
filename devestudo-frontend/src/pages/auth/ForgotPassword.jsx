import { Link } from "react-router-dom";

export default function ForgotPassword() {
  return (
    <div className="auth-page">
      <div className="auth-card auth-card--compact">
        <h1 className="auth-title">Recuperar Senha</h1>
        <p className="auth-subtitle" role="status">
          A recuperação de senha será implementada em uma atualização futura.
        </p>

        <div className="auth-actions auth-actions--center">
          <Link to="/">Voltar ao login</Link>
        </div>
      </div>
    </div>
  );
}
