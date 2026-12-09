import type { CSSProperties } from 'react';
import { Rose } from '../flowers/Rose';
import { characters } from '../../config/personalization';
import './characters.css';

export type Who = 'coco' | 'daisy';

type Props = {
  who: Who;
  className?: string;
  style?: CSSProperties;
  /** Hide from assistive tech (decorative use). */
  decorative?: boolean;
};

/**
 * Coco and Daisy: a little chibi couple, drawn in SVG.
 * Coco: messy dark hair, a cream hoodie with drawstrings.
 * Daisy: dark hair with soft bangs, a butter-yellow sweater, a tiny red rose clip.
 *
 * Both are drawn facing right in a 100 × 120 box; Daisy is mirrored with CSS so
 * she faces left. Poses are CSS classes on a parent:
 *   .is-walking  .is-pulling  .is-hugging  .is-kissing
 * The front hand sits at (98, 86), used to attach the rope.
 */
export function Character({ who, className = '', style, decorative = true }: Props) {
  const coco = who === 'coco';
  return (
    <svg
      className={`char char--${who} ${className}`}
      viewBox="0 0 100 120"
      style={style}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : coco ? characters.him.name : characters.her.name}
      overflow="visible"
    >
      <ellipse className="char__shadow" cx="50" cy="116.5" rx="26" ry="3.4" />
      <g className="char__lean">
        {/* legs and shoes */}
        <g className="char__feet">
          <rect className="char__leg" x="36" y="102" width="9" height="11" rx="3" />
          <rect className="char__leg" x="55" y="102" width="9" height="11" rx="3" />
          <ellipse className="char__foot char__foot--a" cx="41" cy="113" rx="7.5" ry="4.2" />
          <ellipse className="char__foot char__foot--b" cx="60" cy="113" rx="7.5" ry="4.2" />
        </g>

        {/* back arm */}
        <g className="char__arm-back">
          <path className="char__cloth" d="M31 80C24 84 21 92 23 98C25 101 29 100 30 97C30 91 33 86 36 83Z" />
          <circle className="char__skin" cx="26" cy="99" r="4" />
        </g>

        {/* long hair behind the head (Daisy) */}
        {!coco && (
          <path
            className="char__hair"
            d="M20 44C16 22 34 11 53 11C73 11 89 24 85 46C85 55 87 62 91 67C85 70 80 67 78 62L27 62C24 67 19 70 13 67C17 62 20 54 20 44Z"
          />
        )}

        <g className="char__body-wrap">
          {/* top: hoodie or sweater */}
          <path className="char__cloth" d="M31 75C34 70 66 70 70 75C73 84 76 96 77 105C77 109 23 109 23 105C24 96 27 84 31 75Z" />
          <path className="char__cloth-shade" d="M24 101C40 104 60 104 76 101L77 105C77 109 23 109 23 105Z" />
          {coco ? (
            <>
              {/* hood collar and drawstrings */}
              <path className="char__collar" d="M35 74C40 80 60 80 66 74" />
              <path className="char__string" d="M46 78L45 90" />
              <path className="char__string" d="M55 78L56 90" />
              <circle className="char__string-tip" cx="45" cy="91" r="1.4" />
              <circle className="char__string-tip" cx="56" cy="91" r="1.4" />
            </>
          ) : (
            <>
              <path className="char__collar" d="M38 73C42 77 58 77 63 73" />
              <path className="char__rib" d="M26 99C42 101.5 58 101.5 74 99" />
            </>
          )}

          {/* neck and head */}
          <rect className="char__skin" x="45" y="66" width="11" height="8" rx="3" />
          <circle className="char__skin" cx="25" cy="48" r="5" />
          <ellipse className="char__head" cx="52" cy="44" rx="28.5" ry="27" />

          {/* face */}
          <g className="char__face">
            <g className="char__eyes-open">
              <ellipse className="char__eye" cx="57" cy="50" rx="2.7" ry="3.6" />
              <ellipse className="char__eye" cx="71" cy="50" rx="2.7" ry="3.6" />
              <circle className="char__glint" cx="58" cy="48.6" r="1" />
              <circle className="char__glint" cx="72" cy="48.6" r="1" />
            </g>
            <g className="char__eyes-closed">
              <path className="char__lid" d="M53.5 51.5Q57 47.5 60.5 51.5" />
              <path className="char__lid" d="M67.5 51.5Q71 47.5 74.5 51.5" />
            </g>
            <ellipse className="char__cheek" cx="51" cy="57" rx="5.4" ry="3.3" />
            <ellipse className="char__cheek" cx="76.5" cy="57" rx="4.6" ry="3.1" />
            <path className="char__mouth char__mouth--smile" d={coco ? 'M61.5 58.5Q64 61.5 66.5 58.5' : 'M62 58.8Q64 61 66 58.8'} />
            <path className="char__mouth-open" d="M60.5 57.5Q64 57 67.5 57.5Q67 63 64 63Q61 63 60.5 57.5Z" />
          </g>

          {/* hair on top */}
          {coco ? (
            <g className="char__hair">
              <path d="M21 48C17 24 34 10 54 11C74 12 88 26 83 48C80 42 77 38 73 36C73 42 69 44 64 42C64 37 60 34 56 35C53 41 47 43 42 40C42 35 38 34 34 36C31 42 27 45 21 48Z" />
              <path d="M44 13C41 7 46 2 52 5C49 7 49 10 50 12Z" />
              <path d="M58 12C60 6 67 5 70 10C66 9 63 11 62 14Z" />
              <path d="M25 31C18 29 14 35 16 40C19 37 22 36 26 38Z" />
            </g>
          ) : (
            <g className="char__hair">
              <path d="M23 44C22 24 38 15 54 15C71 15 83 26 81 44C77 38 73 36 69 37C66 33 61 34 58 37C54 33 48 34 44 38C40 34 33 37 23 44Z" />
            </g>
          )}
          <path className="char__hair-shine" d={coco ? 'M40 20C46 17 54 17 60 19' : 'M40 21C46 18 55 18 61 20'} />

          {/* birthday party hat */}
          <g className="char__hat" transform={coco ? 'rotate(-14 54 18) translate(54 18) scale(1.45) translate(-54 -18)' : 'rotate(-10 50 19) translate(50 19) scale(1.45) translate(-50 -19)'}>
            <path className="char__hat-cone" d={coco ? 'M42 18L66 18L55 -10Z' : 'M39 19L61 19L51 -8Z'} />
            <path className="char__hat-stripe" d={coco ? 'M45.5 9.5L62.5 9.5M49 1L59.5 1' : 'M42.5 10.5L57.5 10.5M46 2L54.5 2'} />
            <path className="char__hat-band" d={coco ? 'M41 18.5Q54 21.5 67 18.5' : 'M38 19.5Q50 22.5 62 19.5'} />
            <circle className="char__hat-pom" cx={coco ? 55 : 51} cy={coco ? -10 : -8} r="3.6" />
          </g>

          {!coco && (
            <g className="char__flower" transform="translate(75 29) scale(0.42)">
              <path className="char__clip-leaf" d="M12 8C22 6 30 12 32 22C21 23 13 18 12 8Z" />
              <path className="char__clip-leaf" d="M-12 10C-22 10 -29 17 -29 27C-19 26 -12 20 -12 10Z" />
              <Rose turn={20} />
            </g>
          )}
        </g>

        {/* front arm (holds the rope / hugs) */}
        <g className="char__arm-front">
          <path className="char__cloth" d="M66 78C74 79 86 82 93 84C96 85 96 90 93 90C85 90 74 89 67 88Z" />
          <circle className="char__skin" cx="96" cy="87" r="4.4" />
        </g>
      </g>
    </svg>
  );
}
