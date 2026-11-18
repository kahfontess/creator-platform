// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { EntityForm } from '@/components/entity-form';
import { Dialog } from '@/components/ui';
import { seed } from '@/server/repositories/demo-store';
import { context, snapshot } from '@/server/repositories/demo-workspace';
afterEach(cleanup);
it('provides labels and shows server-side validation errors in a form', async () => {
  const db = seed();
  const ws = snapshot(db, context(db, db.users[0].id));
  render(
    <EntityForm
      resource="brands"
      ws={ws}
      close={() => {}}
      save={async () => {
        throw new Error('E-mail inválido');
      }}
    />,
  );
  fireEvent.change(screen.getByLabelText('Nome da marca *'), {
    target: { value: 'Marca fictícia' },
  });
  fireEvent.submit(screen.getByRole('button', { name: 'Salvar' }).closest('form')!);
  expect(await screen.findByRole('alert')).toHaveTextContent('E-mail inválido');
});
it('gives dialogs accessible names and closes by the explicit control', () => {
  let closed = false;
  render(
    <Dialog
      title="Editar marca"
      open
      onClose={() => {
        closed = true;
      }}
    >
      <p>Conteúdo</p>
    </Dialog>,
  );
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Editar marca');
  fireEvent.click(screen.getByRole('button', { name: 'Fechar diálogo' }));
  expect(closed).toBe(true);
});
