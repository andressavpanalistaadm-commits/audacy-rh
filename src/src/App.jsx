import { useState } from 'react';

const companies = [
  'Grupo Audacy',
  'Lacoste Americana Shopping',
  'Havanna',
  'Kmel Coffee',
  'Luiza Barcellos',
  'OAKBERRY',
];

export default function App() {
  const [selectedCompany, setSelectedCompany] = useState('');

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">AUDACY <span>RH</span></div>
        <div className="user">Andressa Soares · Administradora</div>
      </header>

      <section className="welcome">
        <p className="eyebrow">GESTÃO DE PESSOAS</p>
        <h1>Bem-vinda ao AUDACY RH</h1>
        <p>Centralize o controle de ponto e a gestão das suas unidades.</p>
      </section>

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

      <footer>AUDACY RH · Sistema de Gestão de Pessoas</footer>
    </main>
  );
}
