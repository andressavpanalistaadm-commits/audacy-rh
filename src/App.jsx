
import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const companies = [
  'Grupo Audacy',
  'Lacoste Americana Shopping',
  'Havanna',
  'Kmel Coffee',
  'Luiza Barcellos',
  'OAKBERRY',
];

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);

        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true);
          setMessage('Crie sua nova senha.');
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadProfile() {
      if (!session?.user || recoveryMode) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, role, company_id')
        .eq('id', session.user.id)
        .single();

      if (error) {
        setMessage('Login realizado, mas não foi possível carregar o perfil. Verifique o cadastro e as permissões.');
        return;
      }

      setProfile(data);
      setMessage('');
    }

    loadProfile();
  }, [session, recoveryMode]);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage('Não foi possível entrar. Confira seu e-mail e sua senha.');
    }

    setLoading(false);
  }

  async function handleForgotPassword() {
    if (!email) {
      setMessage('Digite seu e-mail para receber o link de recuperação.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://audacy-rh.vercel.app/',
    });

    setMessage(
      error
        ? 'Não foi possível enviar o e-mail. Confira as configurações.'
        : 'Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.'
    );

    setLoading(false);
  }

  async function handleNewPassword(event) {
    event.preventDefault();

    if (newPassword.length < 8) {
      setMessage('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setMessage('Não foi possível alterar a senha. Solicite um novo link de recuperação.');
    } else {
      setRecoveryMode(false);
      setPassword('');
      setNewPassword('');
      setMessage('Senha alterada com sucesso! Você já pode acessar o sistema.');
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null);
    setSelectedCompany('');
    setRecoveryMode(false);
  }

  if (loading) {
    return <main className="app"><p>Carregando AUDACY RH...</p></main>;
  }

  if (recoveryMode) {
    return (
      <main className="app">
        <header className="topbar">
          <div className="brand">AUDACY <span>RH</span></div>
        </header>

        <section className="welcome">
          <p className="eyebrow">SEGURANÇA DA CONTA</p>
          <h1>Crie sua nova senha</h1>
          <p>Escolha uma senha segura para acessar o AUDACY RH.</p>
        </section>

        <section className="panel" style={{ maxWidth: 480 }}>
          <form onSubmit={handleNewPassword}>
            <label>Nova senha</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo de 8 caracteres"
              minLength={8}
              required
              style={{ width: '100%', padding: 13, margin: '10px 0 18px' }}
            />

            <button type="submit" disabled={loading} style={{ padding: 14, width: '100%' }}>
              Salvar nova senha
            </button>
          </form>

          {message && <p style={{ marginTop: 18 }}>{message}</p>}
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="app">
        <header className="topbar">
          <div className="brand">AUDACY <span>RH</span></div>
        </header>

        <section className="welcome">
          <p className="eyebrow">GESTÃO DE PESSOAS</p>
          <h1>Bem-vindo ao AUDACY RH</h1>
          <p>Acesse sua conta para continuar.</p>
        </section>

        <section className="panel" style={{ maxWidth: 480 }}>
          <h2>Entrar no sistema</h2>

          <form onSubmit={handleLogin}>
            <label>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu e-mail"
              required
              style={{ width: '100%', padding: 13, margin: '10px 0 18px' }}
            />

            <label>Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              required
              style={{ width: '100%', padding: 13, margin: '10px 0 18px' }}
            />

            <button type="submit" disabled={loading} style={{ padding: 14, width: '100%' }}>
              Entrar
            </button>
          </form>

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            style={{ marginTop: 18, background: 'none', border: 'none', color: '#416b50', cursor: 'pointer' }}
          >
            Esqueci minha senha
          </button>

          {message && <p style={{ marginTop: 18, color: '#a33' }}>{message}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">AUDACY <span>RH</span></div>
        <button onClick={handleLogout}>Sair</button>
      </header>

      <section className="welcome">
        <p className="eyebrow">PAINEL ADMINISTRATIVO</p>
        <h1>Olá, {profile?.full_name || 'Andressa'}!</h1>
        <p>Bem-vinda ao painel de gestão de pessoas.</p>
      </section>

      {profile ? (
        <section className="panel">
          <h2>Selecione uma empresa</h2>
          <p>Escolha a unidade que deseja administrar.</p>

          <div className="company-grid">
            {companies.map((company) => (
              <button
                key={company}
                className={`company-card ${selectedCompany === company ? 'selected' : ''}`}
                onClick={() => setSelectedCompany(company)}
              >
                <span className="company-icon">▦</span>
                <strong>{company}</strong>
                <span className="access">Acessar unidade →</span>
              </button>
            ))}
          </div>

          {selectedCompany && (
            <div className="selection">
              Empresa selecionada: <strong>{selectedCompany}</strong>
            </div>
          )}
        </section>
      ) : (
        <section className="panel">
          <p>{message || 'Carregando perfil...'}</p>
        </section>
      )}
    </main>
  );
}
