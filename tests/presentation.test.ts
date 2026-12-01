// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createContext, Script } from 'node:vm';

beforeEach(async () => {
  const html = await readFile('presentation/index.html', 'utf8');
  document.documentElement.innerHTML = new DOMParser().parseFromString(html, 'text/html').documentElement.innerHTML;
  const source = await readFile('presentation/tour.js', 'utf8');
  new Script(source).runInContext(createContext({ document }));
});

it('changes desktop/mobile captures without leaving both exposed to assistive navigation', () => {
  const mobile = document.querySelector<HTMLButtonElement>('[data-view="mobile"]')!;
  mobile.click();
  expect(mobile.getAttribute('aria-pressed')).toBe('true');
  expect(document.getElementById('desktop-view')!.hidden).toBe(true);
  expect(document.getElementById('mobile-view')!.hidden).toBe(false);
  document.querySelector<HTMLButtonElement>('[data-view="desktop"]')!.click();
  expect(document.getElementById('mobile-view')!.hidden).toBe(true);
  expect(document.getElementById('desktop-view')!.hidden).toBe(false);
});

it('supports the vertical tab keyboard pattern, focus, selection and panel visibility together', () => {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  tabs[0].focus();
  tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
  expect(document.activeElement).toBe(tabs.at(-1));
  tabs.at(-1)!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
  expect(document.activeElement).toBe(tabs[0]);
  tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
  expect(document.activeElement).toBe(tabs.at(-1));
  for (const tab of tabs) {
    const selected = tab === tabs.at(-1);
    expect(tab.getAttribute('aria-selected')).toBe(String(selected));
    expect(tab.tabIndex).toBe(selected ? 0 : -1);
    expect(document.getElementById(tab.getAttribute('aria-controls')!)!.hidden).toBe(!selected);
  }
});

it('opens the selected full capture with its description and closes through the explicit control', () => {
  const dialog = document.getElementById('screen-dialog') as HTMLDialogElement;
  dialog.showModal = () => dialog.setAttribute('open', '');
  dialog.close = () => dialog.removeAttribute('open');
  document.querySelector<HTMLAnchorElement>('#mobile-view a')!.click();
  expect(dialog.open).toBe(true);
  const image = document.getElementById('full-screen') as HTMLImageElement;
  expect(image.src).toMatch(/screens\/dashboard-mobile\.png$/);
  expect(image.alt).toContain('mobile');
  expect(document.getElementById('screen-title')!.textContent).toContain('mobile');
  document.getElementById('close-screen')!.click();
  expect(dialog.open).toBe(false);
});
