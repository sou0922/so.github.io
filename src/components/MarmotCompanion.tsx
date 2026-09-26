import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import type { FormEvent, RefObject } from 'react';
import { useLanguage } from '../i18n/Language';

import type { PointerState } from '../hooks/usePointerTracking';
const MarmotScene = lazy(() => import('./MarmotScene'));
const replies = ['もきゅ、もきゅきゅ！', 'きゅるる？ もふっ、ぷい！', 'ぴぃー！ もきゅもきゅ。', 'むにゃ、きゅいきゅいっ！', 'ぷきゅっ。もふもふ、きゅ〜！', 'きゅ？ きゅきゅっ、もっ！'];
interface Message { id: number; from: 'you' | 'marmot'; text: string }

export default function MarmotCompanion({ pointer, compact }: { pointer: RefObject<PointerState>; compact: boolean }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [pressed, setPressed] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: 'marmot', text: 'もきゅ！ きゅるる〜' }]);
  const [thinking, setThinking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextId = useRef(1);
  const previousReply = useRef(-1);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const companion = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open || compact) return;
    const viewport = window.visualViewport;
    const update = () => {
      const offset = Math.max(0, innerHeight - (viewport?.height ?? innerHeight) - (viewport?.offsetTop ?? 0));
      companion.current?.style.setProperty('--keyboard-offset', `${offset}px`);
      companion.current?.toggleAttribute('data-keyboard', offset > 80);
    };
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    update();
    return () => { viewport?.removeEventListener('resize', update); viewport?.removeEventListener('scroll', update); };
  }, [open, compact]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, thinking, open]);
  useEffect(() => {
    if (!compact) return;
    setOpen(false);
    setPressed(false);
  }, [compact]);
  useEffect(() => {
    if (!open || compact) return;
    input.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) closeChat();
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open, compact]);
  function closeChat() { setOpen(false); requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true })); }
  function appendMessage(from: Message['from'], text: string) {
    const message = { id: nextId.current++, from, text };
    setMessages(current => [...current, message].slice(-40));
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || thinking) return;
    appendMessage('you', text);
    setDraft('');
    setThinking(true);
    timer.current = setTimeout(() => {
      // Pick a different reply each time; no network requests or external AI service.
      const index = (previousReply.current + 1 + Math.floor(Math.random() * (replies.length - 1))) % replies.length;
      previousReply.current = index;
      appendMessage('marmot', replies[index]);
      pointer.current.reaction = 'chat';
      pointer.current.reactionUntil = performance.now() + 1800;
      setThinking(false);
    }, 650);
  }
  const reply = thinking ? 'もきゅ……' : messages.at(-1)?.text;
  return <aside ref={companion} inert={compact} className={`marmot-companion${open ? ' chat-open' : ''}`} aria-label={t('Marmot')}>
    <div className="companion-scene">
      <Suspense fallback={<div className="model-loading" role="status">{t('Waking up Marmot…')}</div>}>
        <MarmotScene pointer={pointer} signText={open && !compact ? reply : undefined} />
      </Suspense>
    </div>
    {!compact && <div className="companion-controls">
      <button ref={toggle} className="chat-toggle" aria-expanded={open} aria-controls="marmot-chat"
        data-pressed={pressed}
        onPointerDown={event => { if (event.isPrimary && event.button === 0) setPressed(true); }}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onClick={() => setOpen(true)}>
        <Icon name="chat" /><span>{t('Chat with Marmot')}</span>
      </button>
    </div>}
    {open && !compact && <div className="marmot-chat" id="marmot-chat" role="dialog" aria-label={t('Chat with Marmot')}>
      <div ref={log} className="chat-messages sr-only" role="log" aria-live="polite" aria-relevant="additions" aria-label={t('Conversation with Marmot')}>
        {messages.map(message => <div className={`chat-message ${message.from}`} key={message.id}>
          <span className="message-author">{t(message.from === 'you' ? 'You' : 'Marmot')}</span>
          <p>{message.text}</p>
        </div>)}
        {thinking && <p className="chat-thinking">{t('Marmot is thinking…')}</p>}
      </div>
      <form className="chat-form" onSubmit={send}>
        <label className="sr-only" htmlFor="marmot-message">{t('Message for Marmot')}</label>
        <input ref={input} id="marmot-message" value={draft} onChange={event => setDraft(event.target.value)}
          placeholder={t('Say something nice…')} maxLength={280} autoComplete="off" enterKeyHint="send"
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
          }} />
        <button type="submit" disabled={!draft.trim() || thinking} aria-label={t('Send message')}>↑</button>
      </form>
      <button type="button" className="chat-close" onClick={closeChat} aria-label={t('Close chat')}>×</button>
    </div>}
  </aside>;
}
