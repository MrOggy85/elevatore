import type { CSSProperties } from 'react';
import type { Person } from '../sim/types';
import { personColor } from './personColor';
import styles from './Person.module.css';

type Props = { person: Person };

export function PersonFigure({ person }: Props) {
  const color = personColor(person.colorSeed);
  const walking = person.state === 'arriving' || person.state === 'leaving';

  const style = {
    ['--x' as string]: person.x,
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
        {/* head */}
        <circle cx="14" cy="14" r="4.5" fill={color} stroke="#1c1c1c" strokeWidth="1.4" />
        {/* body */}
        <line x1="14" y1="18" x2="14" y2="30" stroke="#1c1c1c" strokeWidth="1.6" strokeLinecap="round" />
        {/* arms */}
        <line x1="14" y1="22" x2="8" y2="27" stroke="#1c1c1c" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="14" y1="22" x2="20" y2="27" stroke="#1c1c1c" strokeWidth="1.4" strokeLinecap="round" />
        {/* legs (walking animation applied via CSS when walking) */}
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
