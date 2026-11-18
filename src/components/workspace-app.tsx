'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Layers3,
  LayoutDashboard,
  Megaphone,
  UsersRound,
  Building2,
  ListChecks,
  Users,
  CreditCard,
  Settings2,
  Plus,
  Search,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  CircleCheck,
  CircleAlert,
  FileCheck2,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Pencil,
  Archive,
  Sparkles,
  ExternalLink,
  Check,
  ShieldCheck,
} from 'lucide-react';
import type { Workspace, Resource, Campaign, Deliverable } from '@/domain/model';
import { campaignLabels, deliverableLabels, quotas } from '@/domain/model';
import { dashboard, isLate } from '@/domain/rules';
import { EntityForm } from './entity-form';
import {
  AccessDenied,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FormField,
  Pagination,
  StatCard,
  StatusBadge,
  Toast,
} from './ui';

const navigation = [
  ['overview', 'Visão geral', LayoutDashboard],
  ['campanhas', 'Campanhas', Megaphone],
  ['criadores', 'Criadores', UsersRound],
  ['marcas', 'Marcas', Building2],
  ['entregas', 'Entregas', ListChecks],
  ['equipe', 'Equipe', Users],
  ['assinatura', 'Assinatura', CreditCard],
  ['configuracoes', 'Configurações', Settings2],
] as const;
const resourceMap: Record<string, Resource> = {
  campanhas: 'campaigns',
  criadores: 'creators',
  marcas: 'brands',
  entregas: 'deliverables',
};
const names: Record<Resource, string> = {
  brands: 'marca',
  creators: 'criador',
  campaigns: 'campanha',
  deliverables: 'entrega',
};
const formatDate = (s: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(s.length === 10 ? `${s}T12:00:00Z` : s));
const money = (n: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(n / 100);
async function request(url: string, body: unknown) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
export function WorkspaceApp({
  initial,
  section,
  selectedId,
}: {
  initial: Workspace;
  section: string;
  selectedId?: string;
}) {
  const [ws, setWs] = useState(initial),
    [mobile, setMobile] = useState(false),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState('all'),
    [page, setPage] = useState(1);
  const [editor, setEditor] = useState<{
      resource: Resource;
      id?: string;
      campaignId?: string;
    } | null>(null),
    [archive, setArchive] = useState<{ resource: Resource; id: string } | null>(null),
    [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null),
    [busy, setBusy] = useState(false);
  const title = navigation.find((n) => n[0] === section)?.[1] || 'Página não encontrada';
  const resource = resourceMap[section],
    manager = ws.role !== 'member';
  const stats = dashboard(ws.campaigns, ws.deliverables);
  const campaign =
    section === 'campanhas' && selectedId
      ? ws.campaigns.find((c) => c.id === selectedId)
      : undefined;
  const deliverable =
    section === 'entregas' && selectedId
      ? ws.deliverables.find((d) => d.id === selectedId)
      : undefined;
  async function refresh() {
    const r = await fetch('/api/workspace', { cache: 'no-store' });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    setWs(d);
  }
  async function save(body: unknown) {
    await request('/api/commands', body);
    await refresh();
    setToast({ text: 'Tudo certo. Alterações salvas.' });
  }
  async function action(body: unknown) {
    setBusy(true);
    try {
      await save(body);
    } catch (e) {
      setToast({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }
  const open = (r: Resource, id?: string, campaignId?: string) =>
    setEditor({ resource: r, id, campaignId });
  const newButton = (r: Resource) => (
    <button className="button" onClick={() => open(r)}>
      <Plus size={17} />
      {r === 'creators' ? 'Novo' : 'Nova'} {names[r]}
    </button>
  );
  const avatar = (name: string, i = 0) => (
    <span className={`avatar avatar-${i % 4}`}>
      {name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')}
    </span>
  );
  const linkedCreators = (c: Campaign) => ws.creators.filter((cr) => c.creator_ids.includes(cr.id));
  function campaignCard(c: Campaign, i: number) {
    const ds = ws.deliverables.filter((d) => d.campaign_id === c.id),
      done = ds.filter((d) => ['approved', 'published'].includes(d.status)).length;
    return (
      <Link className="campaign-card" href={`/app/campanhas/${c.id}`} key={c.id}>
        <div className={`campaign-cover cover-${i % 4}`}>
          <span>{ws.brands.find((b) => b.id === c.brand_id)?.name.toUpperCase()}</span>
          <Sparkles size={39} />
          <strong>{c.name}</strong>
          <ArrowUpRight size={21} />
        </div>
        <div className="campaign-card-body">
          <div className="card-title">
            <h3>{c.name}</h3>
            <StatusBadge status={c.status} label={campaignLabels[c.status]} />
          </div>
          <p>
            {ws.brands.find((b) => b.id === c.brand_id)?.name} <span>·</span> Até{' '}
            {formatDate(c.due_date)}
          </p>
          <div className="campaign-progress">
            <span>Entregas aprovadas</span>
            <b>
              {done}/{ds.length}
            </b>
          </div>
          <div className="progress-track">
            <span style={{ width: `${ds.length ? (done / ds.length) * 100 : 0}%` }} />
          </div>
          <div className="campaign-card-bottom">
            <div className="avatar-stack">
              {linkedCreators(c)
                .slice(0, 3)
                .map((cr, j) => (
                  <span key={cr.id}>{avatar(cr.display_name, j)}</span>
                ))}
              <small>{c.creator_ids.length} criadores</small>
            </div>
            <ArrowRight size={17} />
          </div>
        </div>
      </Link>
    );
  }
  function deliveryTable(items: Deliverable[]) {
    return items.length ? (
      <DataTable>
        <thead>
          <tr>
            <th>Entrega / campanha</th>
            <th>Criador</th>
            <th>Prazo</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Ação</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((d) => (
            <tr key={d.id}>
              <td>
                <Link href={`/app/entregas/${d.id}`} className="table-primary">
                  {d.title}
                </Link>
                <small>
                  {ws.campaigns.find((c) => c.id === d.campaign_id)?.name} · {d.platform}
                </small>
              </td>
              <td>
                <span className="person-cell">
                  {avatar(ws.creators.find((c) => c.id === d.creator_id)?.display_name || 'CR')}
                  <span>{ws.creators.find((c) => c.id === d.creator_id)?.display_name}</span>
                </span>
              </td>
              <td>
                <span className={isLate(d) ? 'late-text' : ''}>
                  {isLate(d) && <CircleAlert size={13} />} {formatDate(d.due_at)}
                </span>
              </td>
              <td>
                <StatusBadge status={d.status} label={deliverableLabels[d.status]} />
              </td>
              <td>
                <Link
                  href={`/app/entregas/${d.id}`}
                  className="icon-button"
                  aria-label={`Abrir ${d.title}`}
                >
                  <ArrowUpRight size={17} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    ) : (
      <EmptyState
        title="Nenhuma entrega por aqui"
        text="Crie a primeira entrega para acompanhar o progresso da campanha."
      />
    );
  }
  const filteredCampaigns = ws.campaigns.filter(
    (c) =>
      (filter === 'all' || c.status === filter) &&
      `${c.name} ${ws.brands.find((b) => b.id === c.brand_id)?.name}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const filteredDeliverables = ws.deliverables.filter(
    (d) =>
      (filter === 'all' || (filter === 'late' ? isLate(d) : d.status === filter)) &&
      d.title.toLowerCase().includes(query.toLowerCase()),
  );
  async function formCommand(e: FormEvent<HTMLFormElement>, type: 'organization' | 'comment') {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    await action({ action: type, id: type === 'comment' ? deliverable?.id : undefined, data });
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo
      </a>
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Fechar menu ao clicar fora"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        className={`sidebar ${mobile ? 'sidebar-open' : ''}`}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setMobile(false);
        }}
      >
        <button
          className="icon-button sidebar-menu-close"
          aria-label="Fechar navegação"
          onClick={() => setMobile(false)}
        >
          <X size={19} />
        </button>
        <Link href="/app" className="wordmark">
          <span className="logo-mark">
            <Layers3 size={22} />
          </span>
          creator<span className="wordmark-light">platform</span>
        </Link>
        <div className="org-switch">
          <span className="org-monogram">{ws.organization.name.slice(0, 1)}</span>
          <div>
            <strong>{ws.organization.name}</strong>
            <span>Seu espaço de trabalho</span>
          </div>
          <ChevronDown size={15} />
          <select
            aria-label="Organização ativa"
            value={ws.organization.id}
            onChange={async (e) => {
              try {
                await request('/api/organizations', { organization_id: e.target.value });
                window.location.assign(new URL('/app', window.location.origin));
              } catch (e) {
                setToast({ text: (e as Error).message, error: true });
              }
            }}
          >
            {ws.organizations.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <span className="nav-label">OPERAÇÃO</span>
        <nav aria-label="Navegação do espaço">
          {navigation.map(([id, name, Icon], i) => (
            <div key={id}>
              {i === 5 && <span className="nav-label workspace-label">ESPAÇO DE TRABALHO</span>}
              <Link
                href={id === 'overview' ? '/app' : `/app/${id}`}
                className={`nav-item ${section === id ? 'active' : ''}`}
                aria-current={section === id ? 'page' : undefined}
              >
                <Icon size={18} />
                {name}
                {id === 'entregas' && stats.pending > 0 && (
                  <span className="nav-count">{stats.pending}</span>
                )}
              </Link>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">
              <Sparkles size={19} />
            </span>
            <strong>Um bom fluxo começa aqui.</strong>
            <p>Conecte sua próxima ideia a uma campanha.</p>
            <Link href="/app/campanhas">
              Ver campanhas <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="profile">
            {avatar(ws.user.name)}
            <div>
              <strong>{ws.user.name}</strong>
              <span>
                {ws.role === 'owner'
                  ? 'Responsável'
                  : ws.role === 'admin'
                    ? 'Administrador'
                    : 'Membro'}
              </span>
            </div>
            <button
              className="icon-button"
              aria-label="Sair da conta"
              onClick={async () => {
                try {
                  await request('/api/auth', { action: 'logout' });
                  window.location.assign(new URL('/login', window.location.origin));
                } catch (e) {
                  setToast({ text: (e as Error).message, error: true });
                }
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div>
            <button
              className="icon-button mobile-toggle"
              aria-label="Abrir navegação"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="breadcrumb">
              Seu espaço <span>/</span> <b>{title}</b>
            </span>
          </div>
          <div className="topbar-right">
            {ws.demo && (
              <span className="demo-chip">
                <span />
                DEMO_MODE
              </span>
            )}
            <span className="today">
              {new Intl.DateTimeFormat('pt-BR', {
                day: 'numeric',
                month: 'long',
                timeZone: 'America/Sao_Paulo',
              }).format(new Date())}
            </span>
            <span className="topbar-avatar">{ws.user.name.slice(0, 1)}</span>
          </div>
        </header>
        <main className="workspace-content" id="main-content">
          {ws.demo && (
            <div className="demo-notice">
              <ShieldCheck size={15} />
              <span>
                Demonstração local com dados sintéticos. As alterações ficam salvas neste
                computador.
              </span>
              <Link href="/privacidade">
                Saiba mais <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
          <div className="page-heading">
            <div>
              <span className="eyebrow">
                {section === 'overview' ? 'CADA CONEXÃO CONTA' : 'SEU FLUXO DE TRABALHO'}
              </span>
              <h1>
                {campaign
                  ? campaign.name
                  : deliverable
                    ? deliverable.title
                    : section === 'overview'
                      ? `Olá, ${ws.user.name.split(' ')[0]}. Vamos fazer fluir?`
                      : title}
              </h1>
              <p>
                {section === 'overview'
                  ? 'Uma visão clara da operação, para você focar no próximo passo.'
                  : campaign
                    ? 'Do briefing ao último detalhe, tudo conectado.'
                    : deliverable
                      ? 'Contexto, conteúdo e progresso em um só lugar.'
                      : (
                          {
                            campanhas: 'Ideias em movimento. Acompanhe cada conexão.',
                            criadores: 'Os talentos que dão vida às suas campanhas.',
                            marcas: 'Relações que se transformam em grandes projetos.',
                            entregas: 'O próximo passo de cada conteúdo, sem perder o prazo.',
                            equipe: 'Pessoas e permissões do seu espaço de trabalho.',
                            assinatura: 'Capacidade para o momento da sua operação.',
                            configuracoes: 'Deixe o espaço com a cara da sua equipe.',
                          } as Record<string, string>
                        )[section]}
              </p>
            </div>
            <div className="heading-actions">
              {section === 'overview' && manager && newButton('campaigns')}
              {resource &&
                !selectedId &&
                (manager || resource === 'deliverables') &&
                newButton(resource)}
              {campaign && (
                <>
                  <button
                    className="button secondary"
                    onClick={() => open('campaigns', campaign.id)}
                  >
                    <Pencil size={15} />
                    Editar
                  </button>
                  <button
                    className="button"
                    onClick={() => open('deliverables', undefined, campaign.id)}
                  >
                    <Plus size={16} />
                    Nova entrega
                  </button>
                </>
              )}
              {deliverable && (
                <button className="button" onClick={() => open('deliverables', deliverable.id)}>
                  <Pencil size={15} />
                  Atualizar entrega
                </button>
              )}
            </div>
          </div>
          {section === 'overview' && (
            <>
              <div className="stat-grid">
                <StatCard
                  label="Campanhas em andamento"
                  value={stats.active}
                  detail="Projetos em movimento"
                  icon={<Megaphone size={19} />}
                />
                <StatCard
                  label="Entregas pendentes"
                  value={stats.pending}
                  detail="Cada próximo passo conta"
                  icon={<ListChecks size={19} />}
                />
                <StatCard
                  label="Entregas atrasadas"
                  value={stats.late}
                  detail={stats.late ? 'Precisam da sua atenção' : 'Tudo dentro do prazo'}
                  icon={<Clock3 size={19} />}
                  tone="stat-warning"
                />
                <StatCard
                  label="Aguardando revisão"
                  value={stats.review}
                  detail="Prontas para seu olhar"
                  icon={<FileCheck2 size={19} />}
                />
              </div>
              <div className="section-heading">
                <div>
                  <h2>
                    Campanhas em movimento <span className="count-label">{stats.active}</span>
                  </h2>
                  <p>Do planejamento à última entrega.</p>
                </div>
                <Link href="/app/campanhas" className="text-link">
                  Ver todas <ArrowRight size={16} />
                </Link>
              </div>
              <div className="campaign-grid">
                {ws.campaigns
                  .filter((c) => !['completed', 'cancelled'].includes(c.status))
                  .slice(0, 2)
                  .map(campaignCard)}
                {manager && (
                  <button className="new-campaign-card" onClick={() => open('campaigns')}>
                    <span>
                      <Plus size={24} />
                    </span>
                    <strong>Sua próxima grande ideia</strong>
                    <p>Transforme uma conexão em campanha.</p>
                    <b>
                      Criar campanha <ArrowUpRight size={16} />
                    </b>
                  </button>
                )}
              </div>
              <div className="panel attention-panel">
                <div className="section-heading">
                  <div>
                    <h2>
                      <span className="attention-dot" />
                      Precisa de atenção
                    </h2>
                    <p>Entregas em aberto, organizadas pelo prazo mais próximo.</p>
                  </div>
                  <Link href="/app/entregas" className="text-link">
                    Ver entregas <ArrowRight size={16} />
                  </Link>
                </div>
                {deliveryTable(
                  ws.deliverables
                    .filter((d) => !['approved', 'published', 'cancelled'].includes(d.status))
                    .sort((a, b) => a.due_at.localeCompare(b.due_at))
                    .slice(0, 5),
                )}
              </div>
              <div className="workspace-footer">
                <span>
                  <span className="online-dot" />
                  Sua operação em um só lugar
                </span>
                <span>Horário de Brasília · {ws.organization.name}</span>
              </div>
            </>
          )}
          {resource && !selectedId && (
            <>
              <div className="list-toolbar">
                <div className="filter-tabs">
                  <button
                    className={filter === 'all' ? 'selected' : ''}
                    onClick={() => {
                      setFilter('all');
                      setPage(1);
                    }}
                  >
                    Todos
                  </button>
                  {resource === 'campaigns' ? (
                    <>
                      <button
                        className={filter === 'active' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('active');
                          setPage(1);
                        }}
                      >
                        Em andamento
                      </button>
                      <button
                        className={filter === 'completed' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('completed');
                          setPage(1);
                        }}
                      >
                        Concluídas
                      </button>
                    </>
                  ) : resource === 'deliverables' ? (
                    <>
                      <button
                        className={filter === 'late' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('late');
                          setPage(1);
                        }}
                      >
                        Atrasadas
                      </button>
                      <button
                        className={filter === 'submitted' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('submitted');
                          setPage(1);
                        }}
                      >
                        Em revisão
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={filter === 'active' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('active');
                          setPage(1);
                        }}
                      >
                        Ativos
                      </button>
                      <button
                        className={filter === 'archived' ? 'selected' : ''}
                        onClick={() => {
                          setFilter('archived');
                          setPage(1);
                        }}
                      >
                        Arquivados
                      </button>
                    </>
                  )}
                </div>
                <label className="search-field">
                  <Search size={17} />
                  <input
                    aria-label={`Buscar ${title.toLowerCase()}`}
                    value={query}
                    placeholder={`Buscar ${title.toLowerCase()}…`}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                  />
                </label>
              </div>
              {resource === 'campaigns' &&
                (filteredCampaigns.length ? (
                  <>
                    <div className="campaign-grid full-grid">
                      {filteredCampaigns.slice((page - 1) * 8, page * 8).map(campaignCard)}
                    </div>
                    <Pagination count={filteredCampaigns.length} page={page} onChange={setPage} />
                  </>
                ) : (
                  <EmptyState
                    title="Nenhuma campanha encontrada"
                    text="Cadastre uma marca e um criador para começar sua primeira campanha."
                    action={manager ? newButton('campaigns') : undefined}
                  />
                ))}
              {resource === 'deliverables' && (
                <div className="panel">
                  {deliveryTable(filteredDeliverables.slice((page - 1) * 8, page * 8))}
                  <Pagination count={filteredDeliverables.length} page={page} onChange={setPage} />
                </div>
              )}
              {(resource === 'brands' || resource === 'creators') &&
                (() => {
                  const rows = ws[resource].filter(
                    (v) =>
                      (filter === 'all' || v.status === filter) &&
                      ('name' in v ? `${v.name} ${v.email}` : `${v.display_name} ${v.handle}`)
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                  );
                  return rows.length ? (
                    <>
                      <div className="directory-grid">
                        {rows.slice((page - 1) * 8, page * 8).map((v, i) => (
                          <article className="directory-card" key={v.id}>
                            <div className="directory-top">
                              {avatar('name' in v ? v.name : v.display_name, i)}
                              <StatusBadge
                                status={v.status}
                                label={v.status === 'active' ? 'Ativo' : 'Arquivado'}
                              />
                            </div>
                            <h3>{'name' in v ? v.name : v.display_name}</h3>
                            <p>{'name' in v ? v.contact_name || 'Marca parceira' : v.handle}</p>
                            <span className="directory-meta">
                              {'primary_platform' in v
                                ? v.primary_platform
                                : v.email || 'Sem contato informado'}
                            </span>
                            {'notes' in v && v.notes && (
                              <p className="directory-notes">{v.notes}</p>
                            )}
                            <div className="directory-actions">
                              {manager && (
                                <>
                                  <button
                                    className="button secondary small"
                                    onClick={() => open(resource, v.id)}
                                  >
                                    <Pencil size={14} />
                                    Editar
                                  </button>
                                  {v.status === 'active' && (
                                    <button
                                      className="icon-button"
                                      aria-label={`Arquivar ${'name' in v ? v.name : v.display_name}`}
                                      onClick={() => setArchive({ resource, id: v.id })}
                                    >
                                      <Archive size={16} />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                      <Pagination count={rows.length} page={page} onChange={setPage} />
                    </>
                  ) : (
                    <EmptyState
                      title={`Nenhum ${names[resource]} encontrado`}
                      text="Comece com um cadastro simples, apenas com os dados necessários."
                      action={manager ? newButton(resource) : undefined}
                    />
                  );
                })()}
            </>
          )}
          {campaign && (
            <>
              <Link className="back-link" href="/app/campanhas">
                ← Todas as campanhas
              </Link>
              <div className="detail-grid">
                <section className="panel detail-panel">
                  <div className="section-heading">
                    <h2>Briefing da campanha</h2>
                    <StatusBadge status={campaign.status} label={campaignLabels[campaign.status]} />
                  </div>
                  <p className="preserve-lines">
                    {campaign.description || 'Nenhum briefing informado.'}
                  </p>
                  <dl className="detail-facts">
                    <div>
                      <dt>Marca</dt>
                      <dd>{ws.brands.find((b) => b.id === campaign.brand_id)?.name}</dd>
                    </div>
                    <div>
                      <dt>Período</dt>
                      <dd>
                        {formatDate(campaign.start_date)} — {formatDate(campaign.due_date)}
                      </dd>
                    </div>
                    <div>
                      <dt>Orçamento informativo</dt>
                      <dd>
                        {campaign.budget_brl_cents != null
                          ? money(campaign.budget_brl_cents)
                          : 'Não informado'}
                      </dd>
                    </div>
                    <div>
                      <dt>Responsável</dt>
                      <dd>
                        {campaign.assignee_id === ws.user.id
                          ? ws.user.name
                          : `Membro ${campaign.assignee_id.slice(0, 8)}`}
                      </dd>
                    </div>
                  </dl>
                </section>
                <aside className="panel detail-panel">
                  <h2>Criadores da campanha</h2>
                  {linkedCreators(campaign).map((c, i) => (
                    <div className="creator-row" key={c.id}>
                      {avatar(c.display_name, i)}
                      <div>
                        <strong>{c.display_name}</strong>
                        <small>
                          {c.handle} · {c.primary_platform}
                        </small>
                      </div>
                    </div>
                  ))}
                </aside>
              </div>
              <section className="panel">
                <div className="section-heading">
                  <h2>Entregas da campanha</h2>
                  <button
                    className="text-link"
                    onClick={() => open('deliverables', undefined, campaign.id)}
                  >
                    <Plus size={16} />
                    Adicionar entrega
                  </button>
                </div>
                {deliveryTable(ws.deliverables.filter((d) => d.campaign_id === campaign.id))}
              </section>
              <section className="panel detail-panel">
                <h2>Atividades recentes</h2>
                {ws.audit_logs
                  .filter(
                    (a) =>
                      a.entity_id === campaign.id ||
                      ws.deliverables.some(
                        (d) => d.id === a.entity_id && d.campaign_id === campaign.id,
                      ),
                  )
                  .slice()
                  .reverse()
                  .slice(0, 8)
                  .map((a) => (
                    <div className="activity" key={a.id}>
                      <CircleCheck size={16} />
                      <span>
                        {a.summary}
                        <small>
                          {a.actor_user_id === ws.user.id ? ws.user.name : 'Membro da equipe'} ·{' '}
                          {formatDate(a.created_at)}
                        </small>
                      </span>
                    </div>
                  ))}
              </section>
            </>
          )}
          {deliverable && (
            <>
              <Link className="back-link" href={`/app/campanhas/${deliverable.campaign_id}`}>
                ← Voltar à campanha
              </Link>
              <section className="panel detail-panel">
                <div className="section-heading">
                  <h2>Briefing da entrega</h2>
                  <StatusBadge
                    status={deliverable.status}
                    label={deliverableLabels[deliverable.status]}
                  />
                </div>
                <p className="preserve-lines">
                  {deliverable.briefing || 'Nenhum briefing informado.'}
                </p>
                <dl className="detail-facts">
                  <div>
                    <dt>Criador</dt>
                    <dd>
                      {ws.creators.find((c) => c.id === deliverable.creator_id)?.display_name}
                    </dd>
                  </div>
                  <div>
                    <dt>Prazo</dt>
                    <dd className={isLate(deliverable) ? 'late-text' : ''}>
                      {formatDate(deliverable.due_at)}{' '}
                      {new Intl.DateTimeFormat('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'America/Sao_Paulo',
                      }).format(new Date(deliverable.due_at))}
                    </dd>
                  </div>
                  <div>
                    <dt>Conteúdo</dt>
                    <dd>
                      {deliverable.platform} · {deliverable.content_type}
                    </dd>
                  </div>
                  <div>
                    <dt>Submissão</dt>
                    <dd>
                      {deliverable.submission_url ? (
                        <a
                          href={deliverable.submission_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link"
                        >
                          Abrir conteúdo <ExternalLink size={14} />
                        </a>
                      ) : (
                        'Ainda não enviada'
                      )}
                    </dd>
                  </div>
                </dl>
              </section>
              <section className="panel detail-panel">
                <h2>Comentários internos</h2>
                <p className="muted">Visíveis apenas à equipe com acesso à campanha.</p>
                {ws.comments
                  .filter((c) => c.deliverable_id === deliverable.id)
                  .map((c) => (
                    <div key={c.id} className="comment">
                      <strong>
                        {c.actor_user_id === ws.user.id ? ws.user.name : 'Membro da equipe'}
                      </strong>
                      <small>{formatDate(c.created_at)}</small>
                      <p className="preserve-lines">{c.body}</p>
                    </div>
                  ))}
                <form onSubmit={(e) => formCommand(e, 'comment')}>
                  <FormField label="Adicionar comentário" name="body">
                    <textarea
                      id="body"
                      name="body"
                      required
                      maxLength={2000}
                      placeholder="Contexto para o próximo passo…"
                    />
                  </FormField>
                  <button className="button" disabled={busy}>
                    Salvar comentário
                  </button>
                </form>
              </section>
            </>
          )}
          {selectedId && !campaign && !deliverable && (
            <EmptyState
              title="Registro não encontrado"
              text="O registro não está disponível neste espaço."
            />
          )}
          {section === 'equipe' &&
            (manager ? (
              <section className="panel detail-panel">
                <div className="section-heading">
                  <h2>Membros da organização</h2>
                  <StatusBadge
                    status="active"
                    label={`${ws.members.filter((m) => m.status === 'active').length} ativos`}
                  />
                </div>
                <p className="notice">
                  Convites com token, expiração e uso único estão previstos para P1. Nenhum convite
                  externo é enviado nesta versão.
                </p>
                {ws.members.map((m) => (
                  <div className="team-row" key={m.id}>
                    {avatar(m.user_id === ws.user.id ? ws.user.name : 'Membro')}
                    <div>
                      <strong>
                        {m.user_id === ws.user.id
                          ? `${ws.user.name} (você)`
                          : `Membro ${m.user_id.slice(0, 8)}`}
                      </strong>
                      <small>
                        {m.role === 'owner'
                          ? 'Responsável pela organização'
                          : m.role === 'admin'
                            ? 'Administrador'
                            : 'Membro'}{' '}
                        · {m.status === 'active' ? 'Ativo' : 'Inativo'}
                      </small>
                    </div>
                    {m.role !== 'owner' && m.user_id !== ws.user.id && (
                      <button
                        disabled={busy}
                        className="button secondary small"
                        onClick={() =>
                          action({
                            action: 'member',
                            id: m.id,
                            data: {
                              role: m.role,
                              status: m.status === 'active' ? 'inactive' : 'active',
                            },
                          })
                        }
                      >
                        {m.status === 'active' ? 'Revogar acesso' : 'Reativar'}
                      </button>
                    )}
                  </div>
                ))}
              </section>
            ) : (
              <AccessDenied />
            ))}
          {section === 'assinatura' &&
            (ws.role === 'member' ? (
              <AccessDenied />
            ) : (
              <>
                <div className="billing-banner">
                  <div>
                    <span className="eyebrow">SUA OPERAÇÃO TEM ESPAÇO</span>
                    <h2>Plano {ws.subscriptions[0]?.plan === 'agency' ? 'Agency' : 'Studio'}</h2>
                    <p>
                      {ws.demo
                        ? 'Assinatura demonstrativa. Nenhuma cobrança é realizada.'
                        : 'Integração de pagamento pendente de configuração e validação sandbox.'}
                    </p>
                  </div>
                  <CreditCard size={50} />
                </div>
                <div className="plan-grid">
                  {(['studio', 'agency'] as const).map((p) => (
                    <article className="plan-card" key={p}>
                      <span className="badge status-planned">PREÇO EM VALIDAÇÃO</span>
                      <h3>{p === 'studio' ? 'Studio' : 'Agency'}</h3>
                      <strong>
                        R$ {p === 'studio' ? '249' : '599'}
                        <small>/mês · hipótese</small>
                      </strong>
                      <ul>
                        <li>
                          <Check size={16} />
                          {quotas[p].creators} criadores ativos
                        </li>
                        <li>
                          <Check size={16} />
                          {quotas[p].members} membros de gestão
                        </li>
                        <li>
                          <Check size={16} />
                          {quotas[p].campaigns} campanhas abertas (limite técnico provisório)
                        </li>
                      </ul>
                      {ws.role === 'owner' && (
                        <button
                          className="button secondary full"
                          disabled={!ws.demo || busy || ws.subscriptions[0]?.plan === p}
                          onClick={() => action({ action: 'billing', data: { plan: p } })}
                        >
                          {ws.subscriptions[0]?.plan === p
                            ? 'Plano demonstrativo atual'
                            : ws.demo
                              ? 'Simular este plano'
                              : 'Sandbox pendente'}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
                <p className="field-help">
                  Limites e preços são provisórios. A seleção demonstrativa não ativa uma assinatura
                  paga.
                </p>
              </>
            ))}
          {section === 'configuracoes' && (
            <section className="panel detail-panel">
              <h2>Seu espaço de trabalho</h2>
              {manager ? (
                <form onSubmit={(e) => formCommand(e, 'organization')}>
                  <FormField label="Nome da organização" name="name" required>
                    <input
                      id="name"
                      name="name"
                      defaultValue={ws.organization.name}
                      minLength={2}
                      maxLength={120}
                      required
                    />
                  </FormField>
                  <button className="button" disabled={busy}>
                    Salvar configurações
                  </button>
                </form>
              ) : (
                <AccessDenied />
              )}
              <div className="settings-info">
                <h3>Ambiente e privacidade</h3>
                <p>Fuso de apresentação: America/Sao_Paulo. Datas armazenadas em UTC.</p>
                <p>
                  {ws.demo
                    ? 'DEMO_MODE ativo · persistência em arquivo local.'
                    : 'Supabase · sessão verificada no servidor e políticas RLS.'}
                </p>
                <Link className="text-link" href="/onboarding">
                  Criar outra organização <ArrowUpRight size={15} />
                </Link>
                <Link className="text-link" href="/privacidade">
                  Aviso de privacidade <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>
          )}
          {!navigation.some((n) => n[0] === section) && (
            <EmptyState title="Página não encontrada" text="Escolha uma seção na navegação." />
          )}
        </main>
      </div>
      {editor && (
        <EntityForm
          key={`${editor.resource}-${editor.id || 'new'}`}
          resource={editor.resource}
          entity={editor.id ? ws[editor.resource].find((e) => e.id === editor.id) : undefined}
          campaignId={editor.campaignId}
          ws={ws}
          close={() => setEditor(null)}
          save={save}
        />
      )}
      <ConfirmDialog
        title="Arquivar este registro?"
        open={!!archive}
        onClose={() => setArchive(null)}
        busy={busy}
        onConfirm={async () => {
          if (!archive) return;
          await action({ action: 'archive', resource: archive.resource, id: archive.id, data: {} });
          setArchive(null);
        }}
      >
        O histórico será preservado. Novas campanhas usam apenas marcas e criadores ativos.
      </ConfirmDialog>
      {toast && <Toast {...toast} close={() => setToast(null)} />}
    </div>
  );
}
