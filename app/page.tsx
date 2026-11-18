import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowRight,
  Layers3,
  Workflow,
  CalendarClock,
  Check,
  LayoutDashboard,
  CircleCheck,
  Sparkles,
} from 'lucide-react';
export default function Home() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link href="/" className="wordmark">
          <span className="logo-mark">
            <Layers3 size={21} />
          </span>
          creator<span className="wordmark-light">platform</span>
        </Link>
        <nav aria-label="Navegação principal">
          <a href="#produto">Produto</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#para-quem">Para quem</a>
          <a href="#planos">Planos</a>
        </nav>
        <Link href="/login" className="button secondary small">
          Entrar <ArrowUpRight size={15} />
        </Link>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="pill">
              <span /> SEU NOVO ESPAÇO DE OPERAÇÃO
            </span>
            <h1>
              Grandes ideias.
              <br />
              Campanhas
              <br />
              <em>em sintonia.</em>
            </h1>
            <p>
              Organize campanhas com creators, do briefing à entrega, em um só lugar. Mais clareza
              para a equipe. Mais espaço para criar.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/login">
                Solicitar demonstração <ArrowRight size={18} />
              </Link>
              <a href="#produto" className="text-link">
                Conhecer o produto ↓
              </a>
            </div>
            <div className="hero-note">
              <Check size={15} /> Para agências boutique e gestores de criadores
            </div>
          </div>
          <div
            className="hero-visual"
            aria-label="Prévia ilustrativa do painel, com dados fictícios"
          >
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="mock-dashboard">
              <div className="mock-nav">
                <Layers3 size={22} />
                <LayoutDashboard size={17} />
                <Workflow size={17} />
                <CalendarClock size={17} />
              </div>
              <div className="mock-body">
                <span className="eyebrow">AURORA STUDIO · DEMONSTRAÇÃO</span>
                <h3>Está tudo conectado.</h3>
                <p>Sua operação, com uma visão mais clara.</p>
                <div className="mock-stats">
                  <div>
                    <span>Campanhas ativas</span>
                    <strong>01</strong>
                    <i>Em movimento ↗</i>
                  </div>
                  <div>
                    <span>Entregas em revisão</span>
                    <strong>01</strong>
                    <i>Prontas para o próximo passo</i>
                  </div>
                </div>
                <div className="mock-campaign">
                  <div className="mock-cover">
                    <Sparkles size={35} />
                    <span>
                      NATIVA
                      <br />
                      <b>Essencial é ser você.</b>
                    </span>
                  </div>
                  <div>
                    <strong>Essencial é ser você</strong>
                    <span className="badge status-active">
                      <i />
                      Em andamento
                    </span>
                    <p>Nativa · 2 criadores · 3 entregas</p>
                    <div className="progress-track">
                      <span style={{ width: '33%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="floating-note">
              <span>
                <CircleCheck size={19} />
              </span>
              <div>
                <strong>Um próximo passo claro.</strong>
                <small>Do briefing ao conteúdo aprovado.</small>
              </div>
            </div>
            <span className="visual-caption">Prévia ilustrativa com dados sintéticos</span>
          </div>
        </section>
        <section className="landing-strip">
          <span>
            MENOS ABAS ABERTAS.
            <br />
            <strong>Mais trabalho fluindo.</strong>
          </span>
          <p>Briefings alinhados.</p>
          <p>Prazos visíveis.</p>
          <p>Equipe conectada.</p>
        </section>
        <section className="landing-section" id="produto">
          <span className="eyebrow">DA IDEIA À ENTREGA</span>
          <h2>
            Uma visão do todo.
            <br />
            <em>Cuidado com cada detalhe.</em>
          </h2>
          <div className="feature-grid">
            {[
              [
                Workflow,
                'Campanhas com contexto',
                'Marcas, criadores, briefing e responsáveis no mesmo espaço.',
              ],
              [
                CalendarClock,
                'Prazos que aparecem',
                'Saiba o que está atrasado e o que precisa do próximo passo.',
              ],
              [
                LayoutDashboard,
                'Clareza para decidir',
                'Acompanhe a operação com indicadores calculados a partir das entregas.',
              ],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Workflow;
              return (
                <article key={String(title)}>
                  <I size={25} />
                  <h3>{String(title)}</h3>
                  <p>{String(text)}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="landing-section how-section" id="como-funciona">
          <div>
            <span className="eyebrow">SIMPLES PARA COMEÇAR</span>
            <h2>
              Seu fluxo.
              <br />
              Um novo ritmo.
            </h2>
            <p>Comece com uma campanha. Evolua com o que a sua equipe precisa.</p>
          </div>
          <ol>
            {[
              ['Crie seu espaço', 'Organize a agência e seus responsáveis.'],
              ['Conecte a campanha', 'Cadastre marca, criadores e briefing.'],
              ['Acompanhe cada entrega', 'Defina prazos, envie links e atualize o progresso.'],
            ].map(([a, b], i) => (
              <li key={a}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{a}</h3>
                  <p>{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="landing-section audience" id="para-quem">
          <span className="eyebrow">FEITO PARA SUA OPERAÇÃO</span>
          <h2>
            Pequenas equipes.
            <br />
            Grandes conexões.
          </h2>
          <p>
            Para agências boutique, gestores de talentos e equipes UGC que coordenam criadores e
            campanhas em paralelo.
          </p>
          <Link href="/login" className="button">
            Explorar demonstração <ArrowUpRight size={18} />
          </Link>
        </section>
        <section className="landing-section" id="planos">
          <span className="eyebrow">CONSTRUA COM A GENTE</span>
          <div className="section-heading">
            <h2>Comece pelo piloto.</h2>
            <p>
              Planos e preços em validação.
              <br />
              Sem checkout ou cobrança nesta versão.
            </p>
          </div>
          <div className="plan-grid">
            {[
              ['Studio', 'Até 5 criadores ativos', 'Uma operação mais próxima.'],
              ['Agency', 'Até 20 criadores ativos', 'Mais conexões em movimento.'],
            ].map(([n, l, d]) => (
              <article className="plan-card" key={n}>
                <span className="badge status-planned">EM VALIDAÇÃO</span>
                <h3>{n}</h3>
                <p>{d}</p>
                <strong>Vamos conversar</strong>
                <ul>
                  <li>
                    <Check size={16} />
                    {l}
                  </li>
                  <li>
                    <Check size={16} />
                    Campanhas, briefings e entregas
                  </li>
                  <li>
                    <Check size={16} />
                    Onboarding para o piloto
                  </li>
                </ul>
                <Link href="/login" className="button secondary full">
                  Solicitar demonstração <ArrowUpRight size={17} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <Link href="/" className="wordmark">
          <Layers3 size={20} />
          creator<span className="wordmark-light">platform</span>
        </Link>
        <span>Produto em desenvolvimento · Nome de trabalho</span>
        <div>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos de demonstração</Link>
        </div>
      </footer>
    </div>
  );
}
