import { useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { Message } from '.';
import { getClassString } from '../get-class-string';
import { SHOW_MESSAGE_EVENT } from './constants';
import './style.scss';
import { MessageData, type ShowMessageDetail } from './types';

export const MessageSet = ({ variant, className, ...props }: HTMLAttributes<HTMLDivElement> & { variant?: string }) => {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const nextId = useRef(0);
  const paused = hovered || focused;

  useEffect(() => {
    const handleMessage = (event: Event) => {
      const detail = (event as CustomEvent<ShowMessageDetail>).detail;
      if (typeof detail?.text === 'string' && detail.text.length) {
        setMessages((current) => [...current, { id: nextId.current++, ...detail }]);
      }
    };

    window.addEventListener(SHOW_MESSAGE_EVENT, handleMessage);
    return () => window.removeEventListener(SHOW_MESSAGE_EVENT, handleMessage);
  }, []);

  const closeMessage = useCallback(
    (id: number) => setMessages((current) => current.filter((message) => message.id !== id)),
    [],
  );

  return (
    <div
      className={[getClassString('message-set', variant), className].filter(Boolean).join(' ')}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!relatedTarget || !currentTarget.contains(relatedTarget)) {
          setFocused(false);
        }
      }}
      {...props}
    >
      {messages.map(({ id, text, alert }) => (
        <Message
          key={id}
          text={text}
          variant={alert ? 'alert' : undefined}
          paused={paused}
          onClose={() => closeMessage(id)}
        />
      ))}
    </div>
  );
};
