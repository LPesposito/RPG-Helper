/**
 * Modal de confirmação reutilizável para ações destrutivas
 * (apagar ficha, remover campos da ficha e itens do inventário).
 */
import { t } from './i18n.js';

let pendingOnConfirm = null;
let eventsBound = false;
let lastFocused = null;

function getModal() {
  return document.getElementById('modal-confirm');
}

function getConfirmElements() {
  const modal = getModal();
  if (!modal) return null;
  const title = document.getElementById('modal-confirm-title');
  const message = document.getElementById('modal-confirm-message');
  const ok = document.getElementById('modal-confirm-ok');
  const cancel = document.getElementById('modal-confirm-cancel');
  const close = document.getElementById('modal-confirm-close');
  if (!title || !message || !ok || !cancel || !close) return null;
  return { modal, title, message, ok, cancel, close };
}

export function closeConfirmModal() {
  const modal = getModal();
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  pendingOnConfirm = null;
  if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus();
  }
  lastFocused = null;
}

function bindConfirmEvents(els) {
  if (eventsBound) return;
  els.close.addEventListener('click', closeConfirmModal);
  els.cancel.addEventListener('click', closeConfirmModal);
  els.ok.addEventListener('click', () => {
    const callback = pendingOnConfirm;
    closeConfirmModal();
    if (callback) callback();
  });
  els.modal.addEventListener('click', e => {
    if (e.target === els.modal) closeConfirmModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !els.modal.classList.contains('hidden')) closeConfirmModal();
  });
  eventsBound = true;
}

export function confirmAction({ title, message, confirmLabel, onConfirm } = {}) {
  const els = getConfirmElements();
  if (!els) {
    console.warn('Modal de confirmação ausente ou incompleto no DOM: ação destrutiva cancelada.');
    return;
  }
  bindConfirmEvents(els);

  lastFocused = document.activeElement || null;
  els.title.textContent = title || t('common.confirm');
  els.message.textContent = message || '';
  els.ok.textContent = confirmLabel || t('common.remove');
  pendingOnConfirm = typeof onConfirm === 'function' ? onConfirm : null;

  els.modal.classList.remove('hidden');
  els.modal.classList.add('flex');
  els.cancel.focus();
}
