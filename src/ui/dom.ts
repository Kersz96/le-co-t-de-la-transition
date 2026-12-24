// SPDX-License-Identifier: GPL-3.0-or-later

import { iconSvg, type IconName } from './icons';

export function h(
  tag: string,
  props: Record<string, unknown> = {},
  ...children: (Node | string | null | undefined)[]
): HTMLElement {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null) continue;
    if (k === 'class') node.className = String(v);
    else if (k === 'text') node.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2), v as EventListener);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of children) {
    if (child !== null && child !== undefined) node.append(child);
  }
  return node;
}

export interface FieldOpts {
  label: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  spanFull?: boolean;
  describeValue?: (v: number) => string;
}

export function numberField(
  value: number | null,
  opts: FieldOpts,
  onChange: (v: number | null) => void
): HTMLElement {
  const input = h('input', {
    type: 'number',
    value: value ?? '',
    min: opts.min,
    max: opts.max,
    step: opts.step ?? 'any',
    inputmode: 'decimal',
    oninput: (e: Event) => {
      const raw = (e.target as HTMLInputElement).value;
      onChange(raw === '' ? null : Number(raw));
    },
  });

  const control = opts.unit
    ? h('div', { class: 'input-with-unit' }, input, h('span', { class: 'input-unit', text: opts.unit }))
    : input;

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    h('label', { text: opts.label }),
    control,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

export function rangeField(
  value: number,
  opts: FieldOpts,
  onChange: (v: number) => void
): HTMLElement {
  const min = opts.min ?? 0;
  const max = opts.max ?? 1;
  const display = h('span', { class: 'range-value', text: formatRange(value, opts) });
  const stage = opts.describeValue
    ? h('div', { class: 'range-stage', text: opts.describeValue(value) })
    : null;

  const setFill = (el: HTMLInputElement, v: number) => {
    const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  };

  const input = h('input', {
    type: 'range',
    min,
    max,
    step: opts.step ?? 0.05,
    value: String(value),
    oninput: (e: Event) => {
      const el = e.target as HTMLInputElement;
      const v = Number(el.value);
      setFill(el, v);
      display.textContent = formatRange(v, opts);
      if (stage && opts.describeValue) stage.textContent = opts.describeValue(v);
      onChange(v);
    },
  }) as HTMLInputElement;
  input.value = String(value);
  setFill(input, value);

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    h('div', { class: 'label-row' }, h('label', { text: opts.label }), display),
    input,
    h(
      'div',
      { class: 'rangebounds' },
      h('span', { text: formatRange(min, opts) }),
      h('span', { text: formatRange(max, opts) })
    ),
    stage,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

export function formatRange(v: number, opts: FieldOpts): string {
  const pct = (opts.max ?? 1) <= 1;
  return pct ? `${Math.round(v * 100)} %` : `${v}${opts.unit ?? ''}`;
}

export function describeInsulationLevel(effort: number): string {
  const pct = Math.round(effort * 100);
  if (pct === 0) return 'Aucun travaux d’isolation prévu';
  if (pct <= 15) return 'Isolation ciblée (toiture, combles ou fenêtres)';
  if (pct <= 30) return 'Isolation des murs (intérieur ou extérieur, environ −25 % de pertes)';
  if (pct <= 45) return 'Bouquet de travaux (murs + toiture + sols)';
  return 'Rénovation globale performante (jusqu’à −60 % de besoin de chauffage)';
}

export function selectField(
  value: string,
  options: { value: string; label: string }[],
  opts: FieldOpts,
  onChange: (v: string) => void,
  extraHelp?: { button: HTMLElement; popover: HTMLElement }
): HTMLElement {
  const select = h(
    'select',
    { onchange: (e: Event) => onChange((e.target as HTMLSelectElement).value) },
    ...options.map((o) => {
      const opt = h('option', { value: o.value, text: o.label });
      if (o.value === value) opt.setAttribute('selected', '');
      return opt;
    })
  );

  const labelEl = extraHelp
    ? h('div', { class: 'label-with-help' }, h('label', { text: opts.label }), extraHelp.button)
    : h('label', { text: opts.label });

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    labelEl,
    extraHelp ? extraHelp.popover : null,
    select,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

export function checkboxField(
  value: boolean,
  label: string,
  onChange: (v: boolean) => void,
  hint?: string,
  spanFull = false
): HTMLElement {
  const id = `chk-${Math.random().toString(36).slice(2, 9)}`;
  const input = h('input', {
    type: 'checkbox',
    id,
    onchange: (e: Event) => onChange((e.target as HTMLInputElement).checked),
  });
  if (value) input.setAttribute('checked', '');
  return h(
    'div',
    { class: `field checkbox${spanFull ? ' span-full' : ''}` },
    input,
    h(
      'div',
      { class: 'checkbox-text' },
      h('label', { for: id, text: label }),
      hint ? h('span', { class: 'hint', text: hint }) : null
    )
  );
}

export function callout(
  icon: IconName,
  title: string,
  bodyNodes: (Node | string)[],
  variant: '' | 'sage' | 'warn' | 'teal' = '',
  extraClass = ''
): HTMLElement {
  return h(
    'div',
    { class: `callout ${variant} ${extraClass}`.trim() },
    h('span', { class: 'callout-icon', 'aria-hidden': 'true' }, iconSvg(icon, 20)),
    h('div', { class: 'callout-body' }, h('p', { class: 'callout-title', text: title }), ...bodyNodes)
  );
}

export function fieldgroup(
  title: string,
  tag: string,
  fields: HTMLElement,
  variant: 'current' | 'effort'
): HTMLElement {
  const titleId = `fg-${Math.random().toString(36).slice(2, 9)}`;
  const cls = variant === 'effort' ? 'fieldgroup effort' : 'fieldgroup current-group';
  return h(
    'div',
    {
      class: cls,
      role: 'group',
      'aria-labelledby': titleId,
    },
    h(
      'div',
      { class: 'fieldgroup-header' },
      h('h3', { class: 'fieldgroup-title', id: titleId }, h('span', { class: 'fieldgroup-swatch' }), title),
      h('span', { class: 'fieldgroup-tag', text: tag })
    ),
    fields
  );
}
