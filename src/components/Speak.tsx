// Say an answer aloud, then hear it back. The recording stays in memory and is dropped when the question closes.
import { useEffect, useRef, useState } from 'react';

const LIMIT = 120;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Speak({ question }: { question: string }) {
  const [state, setState] = useState<'idle' | 'asking' | 'recording' | 'done' | 'blocked'>('idle');
  const [left, setLeft] = useState(LIMIT);
  const [url, setUrl] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef(0);
  const alive = useRef(true);

  const stop = () => {
    clearInterval(timer.current);
    if (recorder.current?.state === 'recording') recorder.current.stop();
  };
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stop(); };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const start = async () => {
    setState('asking');
    setUrl('');
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mic = stream;
      const off = () => mic.getTracks().forEach((t) => t.stop());
      if (!alive.current) return off();
      const rec = new MediaRecorder(mic);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        off();
        if (!alive.current) return;
        setUrl(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })));
        setState('done');
      };
      rec.start();
      recorder.current = rec;
      const began = Date.now();
      setLeft(LIMIT);
      setState('recording');
      timer.current = window.setInterval(() => {
        const rest = Math.max(0, LIMIT - Math.floor((Date.now() - began) / 1000));
        setLeft(rest);
        if (!rest) stop();
      }, 250);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (alive.current) setState('blocked');
    }
  };

  return (
    <div className="speak">
      <div className="row">
        {state === 'recording' ? (
          <>
            <button className="primary" onClick={stop}>Stop recording</button>
            <span className="num" role="timer">{clock(left)} left</span>
          </>
        ) : (
          <button onClick={start} disabled={state === 'asking'} aria-label={`${state === 'done' ? 'Record again' : 'Answer aloud'}: ${question}`}>
            {state === 'asking' ? 'Waiting for the microphone…' : state === 'done' ? 'Record again' : 'Answer aloud'}
          </button>
        )}
      </div>
      {state === 'blocked' && <p className="muted" role="status">The microphone is not available. Allow it for this site in your browser, or type your answer.</p>}
      {url && <audio controls src={url} aria-label="Your recording" />}
    </div>
  );
}
