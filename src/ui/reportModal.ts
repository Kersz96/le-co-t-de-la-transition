// SPDX-License-Identifier: GPL-3.0-or-later

import { CREATOR_NAME, REPORT_EMAIL } from '../config';
import type { RegionConfig } from '../regions/types';
import { h } from './dom';
import { iconSvg } from './icons';
import { copyToClipboard } from './share';

/**
 * Fenêtre « Signaler une erreur ou proposer une source » inspirée de l'approche sobre
 * et transparente de quelleia.com/signaler, allégée et adaptée au simulateur.
 * Prépare l'envoi vers romainzimmer@proton.me (client mail + copie en un clic pour webmail).
 */

interface ReportKind {
  id: string;
  title: string;
  desc: string;
}

const REPORT_KINDS: ReportKind[] = [
  {
    id: 'chiffre',
    title: 'Chiffre, barème ou aide inexacte',
    desc: 'Prix de l’énergie, aide régionale, facteur CO₂ ou date qui ne correspond plus à sa source.',
  },
  {
    id: 'source',
    title: 'Source à proposer ou lien cassé',
    desc: 'Une étude scientifique récente, un portail officiel à ajouter ou un lien qui ne répond plus.',
  },
  {
    id: 'bug',
    title: 'Bug d’affichage ou de calcul',
    desc: 'Problème sur mobile ou ordinateur, graphique, partage ou mise en page PDF.',
  },
  {
    id: 'autre',
    title: 'Autre remarque ou suggestion',
    desc: 'Nouveau territoire à envisager, formulation à clarifier, idée d’évolution.',
  },
];

const SECTION_OPTIONS = [
  { value: 'Tout le site', label: 'Tout le site' },
  { value: '01 · Transport', label: '01 · Transport et mobilité' },
  { value: '02 · Logement', label: '02 · Logement et chauffage' },
  { value: '03 · Alimentation', label: '03 · Alimentation' },
  { value: '04 · Biens durables', label: '04 · Biens durables' },
  { value: '05 · Synthèse & IA', label: '05 · Synthèse, partage et analyse IA' },
  { value: '06 · Sources', label: '06 · Sources scientifiques' },
];

export function openReportModal(region: RegionConfig, defaultSection = 'Tout le site'): void {
  document.getElementById('report-modal')?.remove();

  let selectedKind = REPORT_KINDS[0];
  let selectedSection = defaultSection;

  const feedbackEl = h('p', {
    class: 'report-feedback',
    id: 'report-feedback',
    'aria-live': 'polite',
  });

  const counterEl = h('span', { class: 'report-counter', text: '0 / 2 000 caractères' });
  const textarea = h('textarea', {
    id: 'report-message',
    rows: '4',
    maxlength: '2000',
    placeholder:
      'Décrivez brièvement ce que vous avez vu, ce qui vous semble plus juste et, si possible, un lien vers la source publique…',
    oninput: () => {
      const len = textarea.value.length;
      counterEl.textContent = `${len.toLocaleString('fr-FR')} / 2 000 caractères`;
      if (len >= 5) feedbackEl.textContent = '';
    },
  }) as HTMLTextAreaElement;

  const kindCards: HTMLElement[] = [];
  const kindGrid = h(
    'div',
    { class: 'report-kinds', role: 'radiogroup', 'aria-label': 'Nature du signalement' },
    ...REPORT_KINDS.map((kind, idx) => {
      const btn = h(
        'button',
        {
          type: 'button',
          role: 'radio',
          'aria-checked': String(idx === 0),
          class: `report-kind-btn${idx === 0 ? ' is-active' : ''}`,
          onclick: () => {
            selectedKind = kind;
            kindCards.forEach((c, i) => {
              const active = i === idx;
              c.classList.toggle('is-active', active);
              c.setAttribute('aria-checked', String(active));
            });
          },
        },
        h('strong', { text: kind.title }),
        h('span', { text: kind.desc })
      );
      kindCards.push(btn);
      return btn;
    })
  );

  const sectionSelect = h(
    'select',
    {
      id: 'report-section',
      onchange: () => {
        selectedSection = sectionSelect.value;
      },
    },
    ...SECTION_OPTIONS.map((opt) => {
      const el = h('option', { value: opt.value, text: opt.label });
      if (opt.value === defaultSection) el.setAttribute('selected', '');
      return el;
    })
  ) as HTMLSelectElement;

  const buildReportPayload = () => {
    const message = textarea.value.trim();
    const subject = `[Le coût de la transition] ${selectedKind.title} (${region.label})`;
    const body = [
      `Type : ${selectedKind.title}`,
      `Localisation active : ${region.label}`,
      `Section concernée : ${selectedSection}`,
      `Page : ${window.location.href}`,
      '',
      'Message :',
      message,
    ].join('\n');
    return { message, subject, body };
  };

  const mailtoButton = h(
    'button',
    {
      type: 'button',
      class: 'action',
      id: 'report-send-btn',
      onclick: () => {
        const { message, subject, body } = buildReportPayload();
        if (message.length < 5) {
          feedbackEl.textContent = 'Merci d’écrire quelques mots pour décrire le problème ou la source.';
          feedbackEl.className = 'report-feedback is-error';
          textarea.focus();
          return;
        }
        const href = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        const link = document.createElement('a');
        link.href = href;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();

        feedbackEl.textContent = `Votre messagerie s’ouvre vers ${REPORT_EMAIL}. Si rien ne s’est ouvert (webmail), utilisez le bouton « Copier le message » juste à côté.`;
        feedbackEl.className = 'report-feedback is-ok';
      },
    },
    iconSvg('mail', 17),
    'Envoyer par e-mail'
  );

  const copyButton = h(
    'button',
    {
      type: 'button',
      class: 'action secondary',
      id: 'report-copy-btn',
      onclick: async () => {
        const { message, subject, body } = buildReportPayload();
        if (message.length < 5) {
          feedbackEl.textContent = 'Écrivez d’abord votre message avant de le copier.';
          feedbackEl.className = 'report-feedback is-error';
          textarea.focus();
          return;
        }
        const fullText = `À : ${REPORT_EMAIL}\nObjet : ${subject}\n\n${body}`;
        const ok = await copyToClipboard(fullText);
        feedbackEl.textContent = ok
          ? `Message et adresse (${REPORT_EMAIL}) copiés ! Il ne reste qu’à coller dans votre webmail.`
          : `Copie impossible automatiquement — adresse directe : ${REPORT_EMAIL}.`;
        feedbackEl.className = ok ? 'report-feedback is-ok' : 'report-feedback is-error';
      },
    },
    iconSvg('copy', 16),
    'Copier pour webmail'
  );

  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKeyDown);

  const backdrop = h(
    'div',
    {
      class: 'modal-backdrop',
      id: 'report-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'report-modal-title',
      onclick: (e: Event) => {
        if (e.target === backdrop) close();
      },
    },
    h(
      'div',
      { class: 'modal-window' },
      h(
        'div',
        { class: 'window-bar teal' },
        h(
          'span',
          { class: 'window-bar-left' },
          iconSvg('flag', 16),
          h('span', { id: 'report-modal-title', text: 'Signaler une erreur ou proposer une source' })
        ),
        h('button', {
          type: 'button',
          class: 'help-close',
          'aria-label': 'Fermer la fenêtre de signalement',
          text: '×',
          onclick: close,
        })
      ),
      h(
        'div',
        { class: 'modal-body' },
        h('p', {
          class: 'modal-lead',
          text: `Un chiffre qui ne colle plus à sa source, une aide régionale à actualiser ou un détail à corriger ? Votre signalement est lu directement par ${CREATOR_NAME} (${REPORT_EMAIL}).`,
        }),
        h('p', { class: 'report-step-title', text: '1 · De quoi s’agit-il ?' }),
        kindGrid,
        h(
          'div',
          { class: 'field', style: 'margin-top:0.9rem' },
          h('label', { for: 'report-section', text: '2 · Section concernée (facultatif)' }),
          sectionSelect
        ),
        h(
          'div',
          { class: 'field', style: 'margin-top:0.9rem' },
          h(
            'div',
            { class: 'label-row' },
            h('label', { for: 'report-message', text: '3 · Votre message' }),
            counterEl
          ),
          textarea
        ),
        h('div', { class: 'actions', style: 'margin-top:0.9rem' }, mailtoButton, copyButton),
        feedbackEl,
        h('p', {
          class: 'modal-footnote',
          text: `Aucune donnée enregistrée sur un serveur : le message part uniquement depuis votre propre messagerie vers ${REPORT_EMAIL}.`,
        })
      )
    )
  );

  document.body.appendChild(backdrop);
  textarea.focus();
}
