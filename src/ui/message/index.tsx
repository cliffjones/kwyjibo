import { useEffect, useRef } from 'react';
import { Content } from '../content';
import { Button } from '../button';
import { Card } from '../card';
import { getClassString } from '../get-class-string';
import { Icon } from '../icon';
import { MESSAGE_DURATION } from './constants';
import './style.scss';

export const Message = ({
  text,
  variant,
  paused = false,
  onClose,
}: {
  text: string;
  variant?: string;
  paused?: boolean;
  onClose: () => void;
}) => {
  const closeRef = useRef(onClose);
  const remainingTime = useRef(MESSAGE_DURATION);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (paused) {
      return;
    }

    const startedAt = Date.now();
    const timeout = window.setTimeout(() => closeRef.current(), remainingTime.current);
    return () => {
      window.clearTimeout(timeout);
      remainingTime.current = Math.max(0, remainingTime.current - (Date.now() - startedAt));
    };
  }, [paused]);

  return (
    <Card
      className={getClassString('message', variant)}
      role="status"
      rightToolbar={
        <Button variant="text" title="Close message" onClick={onClose}>
          <Icon name="x" />
        </Button>
      }
      style={{
        animationDuration: `${MESSAGE_DURATION}ms`,
        animationPlayState: paused ? 'paused' : 'running',
      }}
    >
      <Content text={text} />
    </Card>
  );
};
