import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
const origin = 'http://127.0.0.1:3100';
const password = 'Somente-ficticia-12345';
test('complete registration → organization → directory → campaign → three deliveries → dashboard → logout/login', async ({
  page,
}) => {
  const email = `qa-${randomUUID()}@example.com`;
  await page.goto('/login');
  await page.getByRole('button', { name: 'Criar uma conta', exact: true }).click();
  await page.getByLabel('Seu nome').fill('Pessoa QA');
  await page.getByLabel('E-mail', { exact: false }).fill(email);
  await page.getByLabel('Senha (mínimo 12 caracteres)').fill(password);
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  await page.waitForURL('**/onboarding');
  await page.getByLabel('Nome da organização').fill('Agência QA');
  await page.getByRole('button', { name: 'Criar meu espaço' }).click();
  await page.waitForURL('**/app');
  await page.getByRole('link', { name: 'Marcas', exact: true }).click();
  await page.getByRole('button', { name: 'Nova marca', exact: true }).first().click();
  await page.getByLabel('Nome da marca').fill('Marca QA');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Marca QA', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Criadores', exact: true }).click();
  await page.getByRole('button', { name: 'Novo criador', exact: true }).first().click();
  await page.getByLabel('Nome público').fill('Criador QA');
  await page.getByLabel('Handle / @usuário').fill('@qa.demo');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Criador QA', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Campanhas', exact: true }).first().click();
  await page.getByRole('button', { name: 'Nova campanha', exact: true }).first().click();
  await page.getByLabel('Nome da campanha').fill('Campanha QA');
  await page.getByLabel('Marca', { exact: false }).selectOption({ label: 'Marca QA' });
  await page.getByLabel('Criador QA', { exact: false }).check();
  await page.getByLabel('Data de início').fill('2026-01-01');
  await page.getByLabel('Prazo final').fill('2030-12-31');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await page.getByRole('link', { name: /Campanha QA/ }).click();
  await expect(page.getByRole('heading', { name: 'Campanha QA', exact: true })).toBeVisible();
  for (const status of ['planned', 'active']) {
    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await page.getByRole('combobox', { name: 'Status', exact: true }).selectOption(status);
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Nova entrega', exact: true }).click();
    await page.getByLabel('Título da entrega').fill(`Entrega QA ${i + 1}`);
    await page
      .getByRole('combobox', { name: 'Criador', exact: true })
      .selectOption({ label: 'Criador QA' });
    await page
      .getByLabel('Prazo (horário de Brasília)')
      .fill(i === 0 ? '2026-01-02T12:00' : `2030-12-0${i + 1}T12:00`);
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  await page.getByRole('link', { name: 'Visão geral', exact: true }).click();
  await expect(page.locator('.stat-card').nth(0).locator('strong')).toHaveText('01');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('03');
  await expect(page.locator('.stat-card').nth(2).locator('strong')).toHaveText('01');
  await page.reload();
  await expect(page.getByRole('link', { name: 'Entrega QA 1', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await page.waitForURL('**/login');
  await page.getByLabel('E-mail', { exact: false }).fill(email);
  await page.getByLabel('Senha (mínimo 12 caracteres)').fill(password);
  await page.getByRole('button', { name: 'Entrar na plataforma' }).click();
  await page.waitForURL('**/app');
  await expect(page.locator('.stat-card').nth(1).locator('strong')).toHaveText('03');
});
test('adversarial HTTP requests and cross-tenant UI isolation', async ({ browser, request }) => {
  expect((await request.get('/api/workspace')).status()).toBe(401);
  expect(
    (
      await request.post('/api/commands', { data: { action: 'billing', data: { plan: 'agency' } } })
    ).status(),
  ).toBe(403);
  const a = await browser.newContext(),
    b = await browser.newContext();
  const signup = async (ctx: typeof a, name: string) => {
    const r = await ctx.request.post('/api/auth', {
      headers: { origin },
      data: { action: 'signup', name, email: `${randomUUID()}@example.com`, password },
    });
    expect(r.ok()).toBe(true);
    const org = await ctx.request.post('/api/organizations', {
      headers: { origin },
      data: { name },
    });
    expect(org.ok()).toBe(true);
  };
  await signup(a, 'Agência A QA');
  await signup(b, 'Agência B QA');
  const created = await a.request.post('/api/commands', {
    headers: { origin },
    data: { action: 'save', resource: 'brands', data: { name: 'Segredo da agência A' } },
  });
  const id = (await created.json()).id;
  expect(created.ok()).toBe(true);
  const fixture = async (ctx: typeof a, resource: string, data: unknown) => {
    const response = await ctx.request.post('/api/commands', {
      headers: { origin },
      data: { action: 'save', resource, data },
    });
    expect(response.ok()).toBe(true);
    return (await response.json()).id as string;
  };
  const creator = await fixture(a, 'creators', {
    display_name: 'Criador secreto A',
    handle: '@isolado.a',
    primary_platform: 'Instagram',
  });
  const user = (await (await a.request.get('/api/workspace')).json()).user.id;
  const campaign = await fixture(a, 'campaigns', {
    name: 'Campanha secreta A',
    brand_id: id,
    creator_ids: [creator],
    status: 'draft',
    start_date: '2026-01-01',
    due_date: '2030-12-31',
    assignee_id: user,
  });
  const delivery = await fixture(a, 'deliverables', {
    title: 'Entrega secreta A',
    campaign_id: campaign,
    creator_id: creator,
    platform: 'Instagram',
    content_type: 'Reels',
    due_at: '2030-12-01T12:00:00Z',
    status: 'todo',
  });
  const brandB = await fixture(b, 'brands', { name: 'Marca B QA' });
  const creatorB = await fixture(b, 'creators', {
    display_name: 'Criador B QA',
    handle: '@isolado.b',
    primary_platform: 'TikTok',
  });
  const userB = (await (await b.request.get('/api/workspace')).json()).user.id;
  const campaignB = await fixture(b, 'campaigns', {
    name: 'Campanha B QA',
    brand_id: brandB,
    creator_ids: [creatorB],
    status: 'draft',
    start_date: '2026-01-01',
    due_date: '2030-12-31',
    assignee_id: userB,
  });
  await fixture(b, 'deliverables', {
    title: 'Entrega B QA',
    campaign_id: campaignB,
    creator_id: creatorB,
    platform: 'TikTok',
    content_type: 'Vídeo',
    due_at: '2030-12-01T12:00:00Z',
    status: 'todo',
  });
  const response = await b.request.get('/api/workspace');
  const isolated = JSON.stringify(await response.json());
  for (const value of [id, creator, campaign, delivery]) expect(isolated).not.toContain(value);
  for (const [resource, target] of [
    ['brands', id],
    ['creators', creator],
    ['campaigns', campaign],
    ['deliverables', delivery],
  ]) {
    for (const action of ['save', 'archive']) {
      const r = await b.request.post('/api/commands', {
        headers: { origin },
        data: { action, resource, id: target, data: { name: 'Intrusão' } },
      });
      expect(r.status()).toBe(404);
    }
  }
  const orgA = (await (await a.request.get('/api/workspace')).json()).organization.id;
  expect(
    (
      await b.request.post('/api/organizations', {
        headers: { origin },
        data: { organization_id: orgA },
      })
    ).status(),
  ).toBe(404);
  expect((await b.request.get(`/api/assets/${delivery}`)).status()).toBe(404);
  expect((await b.request.delete(`/api/commands?id=${id}`)).status()).toBe(405);
  const p = await b.newPage();
  await p.goto('/app/marcas');
  await expect(p.getByText('Segredo da agência A')).toHaveCount(0);
  await p.goto(`/app/campanhas/${campaign}`);
  await expect(p.getByRole('heading', { name: 'Registro não encontrado' })).toBeVisible();
  await p.goto(`/app/entregas/${delivery}`);
  await expect(p.getByRole('heading', { name: 'Registro não encontrado' })).toBeVisible();
  await a.close();
  await b.close();
});
test('demo preview, keyboard dialog and responsive layout at 375px', async ({ page }) => {
  await page.goto('/');
  await page.screenshot({ path: 'evidence/landing-desktop.png', fullPage: true });
  await page.goto('/login');
  await page.getByRole('button', { name: 'Explorar demonstração' }).click();
  await page.waitForURL('**/app');
  await expect(page.getByText('DEMO_MODE', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'evidence/dashboard-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Nova campanha', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole('button', { name: 'Abrir navegação' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('button', { name: 'Abrir navegação' }).click();
  await expect(page.getByRole('navigation', { name: 'Navegação do espaço' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar navegação' }).click();
  await page.screenshot({ path: 'evidence/dashboard-mobile.png', fullPage: true });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.screenshot({ path: 'evidence/landing-mobile.png', fullPage: true });
});
