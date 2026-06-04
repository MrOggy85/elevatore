import type { CSSProperties } from 'react';
import type { Person } from '../sim/types';
import { personColor } from './personColor';
import styles from './Person.module.css';

type Props = {
  person: Person;
  // Target x in 0..1 for arriving/waiting people. Ignored for leaving (server x is used).
  slotX: number;
};

function visualX(person: Person, slotX: number): number {
  if (person.state === 'arriving') {
    // Walk in from x=0 toward the queue slot.
    return person.x * slotX;
  }
  if (person.state === 'waiting') return slotX;
  // leaving / riding / other — use whatever was passed (leaving uses server x).
  return slotX;
}

export function PersonFigure({ person, slotX }: Props) {
  const color = personColor(person.colorSeed);
  const walking = person.state === 'arriving' || person.state === 'leaving';
  const x = visualX(person, slotX);

  const style = {
    ['--x' as string]: x,
  } as CSSProperties;

  const wrapperClass = [
    styles.person,
    person.state === 'arriving' ? styles.arriving : '',
    person.state === 'waiting' ? styles.waiting : '',
    person.state === 'leaving' ? styles.leaving : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClass} style={style}>
      <div className={styles.badge}>{person.toFloor}</div>
      <svg width="28" height="36" viewBox="0 0 28 36" style={{ position: 'absolute', bottom: 0, left: 0 }}>
        <circle cx="14" cy="14" r="4.5" fill={color} stroke="#1c1c1c" strokeWidth="1.4" />
        <line x1="14" y1="18" x2="14" y2="30" stroke="#1c1c1c" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="14" y1="22" x2="8" y2="27" stroke="#1c1c1c" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="14" y1="22" x2="20" y2="27" stroke="#1c1c1c" strokeWidth="1.4" strokeLinecap="round" />
        <line
          x1="14"
          y1="30"
          x2="9"
          y2="36"
          stroke="#1c1c1c"
          strokeWidth="1.6"
          strokeLinecap="round"
          className={walking ? styles.legSwingL : ''}
        />
        <line
          x1="14"
          y1="30"
          x2="19"
          y2="36"
          stroke="#1c1c1c"
          strokeWidth="1.6"
          strokeLinecap="round"
          className={walking ? styles.legSwingR : ''}
        />
      </svg>
    </div>
  );
}
