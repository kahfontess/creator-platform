'use client';
import { useState, type FormEvent } from 'react';
import type { Resource, Workspace, Campaign, Deliverable } from '@/domain/model';
import { campaignLabels, deliverableLabels, platforms } from '@/domain/model';
import { Dialog, FormField } from './ui';
type Entity = Workspace[Resource][number];
export function EntityForm({
  resource,
  entity,
  campaignId,
  ws,
  close,
  save,
}: {
  resource: Resource;
  entity?: Entity;
  campaignId?: string;
  ws: Workspace;
  close: () => void;
  save: (body: unknown) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const v = (key: string, fallback = '') =>
    String((entity as unknown as Record<string, unknown> | undefined)?.[key] ?? fallback);
  const [selectedCampaign, setSelectedCampaign] = useState(
    v('campaign_id', campaignId || ws.campaigns[0]?.id || ''),
  );
  const c = ws.campaigns.find((c) => c.id === selectedCampaign);
  const name = {
    brands: 'marca',
    creators: 'criador',
    campaigns: 'campanha',
    deliverables: 'entrega',
  }[resource];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    const data: Record<string, unknown> = Object.fromEntries(form);
    if (resource === 'campaigns') {
      data.creator_ids = form.getAll('creator_ids');
      data.budget_brl_cents =
        data.budget_brl_cents === '' ? null : Math.round(Number(data.budget_brl_cents) * 100);
    }
    if (resource === 'deliverables')
      data.due_at = new Date(`${String(data.due_at)}:00-03:00`).toISOString();
    try {
      await save({ action: 'save', resource, id: entity?.id, data });
      close();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const field = (key: string, label: string, type = 'text', required = true, fallback = '') => (
    <FormField label={label} name={key} required={required}>
      <input
        id={key}
        name={key}
        type={type}
        defaultValue={v(key, fallback)}
        required={required}
        maxLength={type === 'text' ? 160 : undefined}
      />
    </FormField>
  );
  const options = (
    key: string,
    label: string,
    items: { id: string; name: string }[],
    fallback = '',
  ) => (
    <FormField label={label} name={key} required>
      <select id={key} name={key} defaultValue={v(key, fallback)} required>
        <option value="">Selecione…</option>
        {items.map((i) => (
          <option key={i.id} value={i.id}>
            {i.name}
          </option>
        ))}
      </select>
    </FormField>
  );
  return (
    <Dialog title={`${entity ? 'Editar' : 'Nova'} ${name}`} open onClose={close}>
      <form onSubmit={submit} className="entity-form">
        {resource === 'brands' && (
          <>
            {field('name', 'Nome da marca')}
            {field('contact_name', 'Nome do contato', 'text', false)}
            {field('email', 'E-mail do contato', 'email', false)}
            <FormField label="Observações" name="notes">
              <textarea id="notes" name="notes" defaultValue={v('notes')} maxLength={4000} />
            </FormField>
          </>
        )}
        {resource === 'creators' && (
          <>
            {field('display_name', 'Nome público')}
            {field('handle', 'Handle / @usuário')}
            {options(
              'primary_platform',
              'Rede principal',
              platforms.map((p) => ({ id: p, name: p })),
              'Instagram',
            )}
            {field('email', 'E-mail (opcional)', 'email', false)}
          </>
        )}
        {['brands', 'creators'].includes(resource) && (
          <input type="hidden" name="status" value={v('status', 'active')} />
        )}
        {resource === 'campaigns' && (
          <>
            {field('name', 'Nome da campanha')}
            {options(
              'brand_id',
              'Marca',
              ws.brands
                .filter((b) => b.status === 'active' || b.id === v('brand_id'))
                .map((b) => ({ id: b.id, name: b.name })),
            )}
            <FormField label="Briefing da campanha" name="description">
              <textarea
                id="description"
                name="description"
                defaultValue={v('description')}
                maxLength={8000}
              />
            </FormField>
            <fieldset className="creator-choices">
              <legend>Criadores vinculados *</legend>
              {ws.creators
                .filter(
                  (c) => c.status === 'active' || (entity as Campaign)?.creator_ids?.includes(c.id),
                )
                .map((c) => (
                  <label key={c.id}>
                    <input
                      type="checkbox"
                      name="creator_ids"
                      value={c.id}
                      defaultChecked={(entity as Campaign)?.creator_ids.includes(c.id)}
                    />
                    <span className="avatar small-avatar">
                      {c.display_name.slice(0, 2).toUpperCase()}
                    </span>
                    {c.display_name}
                  </label>
                ))}
              {!ws.creators.length && <p>Cadastre um criador antes de criar a campanha.</p>}
            </fieldset>
            <div className="form-grid">
              {field(
                'start_date',
                'Data de início',
                'date',
                true,
                new Date().toISOString().slice(0, 10),
              )}
              {field('due_date', 'Prazo final', 'date')}
            </div>
            <FormField label="Orçamento informativo (R$)" name="budget_brl_cents">
              <input
                id="budget_brl_cents"
                name="budget_brl_cents"
                type="number"
                min="0"
                step="0.01"
                defaultValue={
                  (entity as Campaign)?.budget_brl_cents != null
                    ? (entity as Campaign).budget_brl_cents! / 100
                    : ''
                }
              />
            </FormField>
            {options(
              'assignee_id',
              'Responsável',
              ws.members
                .filter((m) => m.status === 'active')
                .map((m) => ({
                  id: m.user_id,
                  name:
                    m.user_id === ws.user.id
                      ? `${ws.user.name} (você)`
                      : `Membro ${m.user_id.slice(0, 8)}`,
                })),
              ws.user.id,
            )}
            {entity ? (
              options(
                'status',
                'Status',
                Object.entries(campaignLabels).map(([id, name]) => ({ id, name })),
              )
            ) : (
              <input type="hidden" name="status" value="draft" />
            )}
          </>
        )}
        {resource === 'deliverables' && (
          <>
            {field('title', 'Título da entrega')}
            <FormField label="Campanha" name="campaign_id" required>
              <select
                id="campaign_id"
                name="campaign_id"
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                required
                disabled={!!entity}
              >
                {ws.campaigns
                  .filter(
                    (c) =>
                      !['completed', 'cancelled'].includes(c.status) || c.id === selectedCampaign,
                  )
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              {entity && <input type="hidden" name="campaign_id" value={selectedCampaign} />}
            </FormField>
            {options(
              'creator_id',
              'Criador',
              ws.creators
                .filter((cr) => c?.creator_ids.includes(cr.id))
                .map((cr) => ({ id: cr.id, name: cr.display_name })),
            )}
            <div className="form-grid">
              {options(
                'platform',
                'Plataforma',
                platforms.map((p) => ({ id: p, name: p })),
                'Instagram',
              )}
              {field('content_type', 'Formato', 'text', true, 'Reels')}
            </div>
            <FormField label="Briefing da entrega" name="briefing">
              <textarea
                id="briefing"
                name="briefing"
                defaultValue={v('briefing')}
                maxLength={8000}
              />
            </FormField>
            <FormField label="Prazo (horário de Brasília)" name="due_at" required>
              <input
                type="datetime-local"
                id="due_at"
                name="due_at"
                defaultValue={
                  entity
                    ? new Date(new Date((entity as Deliverable).due_at).getTime() - 3 * 3600000)
                        .toISOString()
                        .slice(0, 16)
                    : ''
                }
                required
              />
            </FormField>
            {field('submission_url', 'Link HTTPS do conteúdo', 'url', false)}
            {entity ? (
              options(
                'status',
                'Status',
                Object.entries(deliverableLabels).map(([id, name]) => ({ id, name })),
              )
            ) : (
              <input type="hidden" name="status" value="todo" />
            )}
            <p className="field-help">
              Uploads estão desativados. Use um link de conteúdo com acesso apropriado.
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="form-message">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={close}>
            Cancelar
          </button>
          <button className="button" disabled={busy}>
            {busy ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
