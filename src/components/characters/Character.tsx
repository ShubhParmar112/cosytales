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

const HATS = {
  coco: { cone: 'M42 18Q54 21.5 66 18L55 -10Z', band: 'M42 18Q54 21.5 66 18', pom: [55, -10], dots: [[49, 12], [54.2, 12.6], [59.4, 12], [52.2, 4], [57, 4], [54.8, -3]] },
  daisy: { cone: 'M39 19Q50 22.5 61 19L51 -8Z', band: 'M39 19Q50 22.5 61 19', pom: [51, -8], dots: [[45.6, 13], [50.4, 13.6], [55.2, 13], [48.4, 5.2], [53, 5.2], [51, -1.4]] },
};

/** One white embroidered flower for the kurta. */
function Stitch({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="char__stitch" transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-2.3" rx="1.25" ry="2" transform={`rotate(${a})`} />
      ))}
    </g>
  );
}

/** A silver jhumka, hanging from 0,0. */
function Earring({ x, y }: { x: number; y: number }) {
  return (
    <g className="char__earring" transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="0" r="1.8" />
      <path d="M-4.4 7.4C-4.4 3.6 -2.2 2 0 2C2.2 2 4.4 3.6 4.4 7.4Z" />
      <circle cx="-3.2" cy="9" r="1" />
      <circle cx="0" cy="9.4" r="1" />
      <circle cx="3.2" cy="9" r="1" />
    </g>
  );
}

/** Five red roses in blush paper. The wrap narrows to his hand at (27, 99). */
function Bouquet() {
  return (
    <g className="char__bouquet">
      <path className="char__leaf" d="M9 84C2 80 -2 83 -4 88C2 91 7 90 11 87Z" />
      <path className="char__leaf" d="M32 77C35 70 40 70 44 73C42 79 37 81 32 81Z" />
      <path className="char__wrap-back" d="M4 86L14 74L30 73L39 82L28 101Z" />
      {[[13, 76, 10], [24, 72.5, 40], [33.5, 78, 70]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(0.34)`}>
          <Rose turn={r} />
        </g>
      ))}
      {[[17.5, 83.5, 25], [28, 83.5, 55]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(0.34)`}>
          <Rose turn={r} />
        </g>
      ))}
      <path className="char__wrap" d="M3 86C9 90 14 91 20 90C27 91 34 88 40 82L30 103C29 106 24 106 22.6 103.4Z" />
      <path className="char__ribbon" d="M20.6 99.4L32 98.4" />
      <circle className="char__skin" cx="26" cy="100" r="4.3" />
    </g>
  );
}

/**
 * Coco and Daisy: a little chibi couple, drawn in SVG after the two of them.
 * Coco (him): dark swept-up hair, thin gold glasses, light stubble, cream hoodie, a watch,
 *   a red thread and a bouquet of red roses for her. When they kiss, his party hat turns into the white hair clip.
 * Daisy (her): long dark wavy hair, silver jhumkas, a blue embroidered kurta.
 *
 * Both are drawn facing right in a 100 × 120 box; Daisy is mirrored with CSS so
 * she faces left. Poses are CSS classes on a parent:
 *   .is-walking  .is-pulling  .is-hugging  .is-kissing
 * The front hand sits at (98, 86), used to attach the rope.
 */
export function Character({ who, className = '', style, decorative = true }: Props) {
  const coco = who === 'coco';
  const hat = HATS[who];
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
            d="M20 44C16 21 34 10 53 10C74 10 90 23 86 46C85 54 91 60 88 68C85 75 91 81 86 89C81 93 75 88 74 82L30 82C29 91 21 98 13 93C7 89 13 82 10 75C7 67 16 62 16 54C16 50 19 48 20 44Z"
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
              {/* embroidered neckline, flowers and hem */}
              <path className="char__collar" d="M40 73C44 77 47 78 50.5 88C54 78 57 77 61 73" />
              <Stitch x={39} y={88} s={1.15} />
              <Stitch x={62} y={88} s={1.15} />
              <Stitch x={32} y={97} s={0.8} />
              <Stitch x={50.5} y={97} />
              <Stitch x={69} y={97} s={0.8} />
              <path className="char__rib" d="M25.5 104.6C42 107 58 107 74.5 104.6" />
            </>
          )}

          {/* neck and head */}
          <rect className="char__skin" x="45" y="66" width="11" height="8" rx="3" />
          <circle className="char__skin" cx="25" cy="48" r="5" />
          {!coco && <Earring x={81} y={54} />}
          <ellipse className="char__head" cx="52" cy="44" rx="28.5" ry="27" />
          {coco && (
            <path
              className="char__stubble"
              d="M24.6 50C28 64 39 70.6 52 70.6C66 70.6 77 63.5 80 50.5C78.5 57 75 60.5 71.5 60.5C69 54.6 59.5 54.6 56.5 60.5C47 64.5 31 62 24.6 50Z"
            />
          )}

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
            {coco && (
              <g className="char__glasses">
                <path d="M50 48.4L26 46" />
                <rect x="50" y="44.4" width="13" height="11.4" rx="4.8" />
                <rect x="65.4" y="44.4" width="12.6" height="11.4" rx="4.8" />
                <path d="M63 48.6Q64.2 47.4 65.4 48.6" />
              </g>
            )}
            <path className="char__mouth-open" d="M60.5 57.5Q64 57 67.5 57.5Q67 63 64 63Q61 63 60.5 57.5Z" />
          </g>

          {/* hair on top */}
          {coco ? (
            <g className="char__hair">
              <path d="M21.5 49C16 25 33 9 55 10C76 10 88 25 82.5 43C81.5 40 80 38 77.5 36C74 35.5 70 32 66.5 29.5C58 34 46 34.5 36 33C32 36 29 41 27.5 50Z" />
              <path d="M60 29C69 29 76 24 79 14.5C82.5 18 83.5 21.5 83 25.5C85.5 24.5 87.3 22.5 88.3 19.5C90.5 28 88 35 80.5 38.5C73 37.5 66 34 60 29Z" />
              <path d="M24 31C17 28 14 33 15.5 39C18.5 36.5 21.5 36 25 38Z" />
            </g>
          ) : (
            <g className="char__hair">
              <path d="M22 50C17 25 36 13 54 13C73 13 87 26 82.5 49C80 40 74 33 62 27C56 34 41 38 31 41C28 44 26.5 48 26 54Z" />
              <path d="M24 46C15 55 25 62 19 70C14 78 23 84 18 94C29 93 34 84 30 76C35 68 27 61 30 52Z" />
            </g>
          )}
          <path className="char__hair-shine" d={coco ? 'M32 27C35 22 38 20 42 18.5' : 'M30 33C34 25 39 21 45 19'} />
          {!coco && <Earring x={26} y={55} />}

          {/* birthday party hat */}
          <g className="char__hat" transform={coco ? 'rotate(-14 54 18) translate(54 18) scale(1.45) translate(-54 -18)' : 'rotate(-10 50 19) translate(50 19) scale(1.45) translate(-50 -19)'}>
            <path className="char__hat-cone" d={hat.cone} />
            {hat.dots.map(([x, y]) => (
              <circle key={`${x}${y}`} className="char__hat-dot" cx={x} cy={y} r="1.25" />
            ))}
            <path className="char__hat-band" d={hat.band} />
            <circle className="char__hat-pom" cx={hat.pom[0]} cy={hat.pom[1]} r="3.6" />
          </g>

          {/* the white hair clip he ends up wearing */}
          {coco && (
            <g className="char__claw">
              <path d="M50 12C43 -2 59 -7 60 3C60.5 8 57 11 54.5 13" />
              <path d="M35 18.5Q38 12 41.5 16.5T48 14.5T55 14T62 15.5T68 19" />
            </g>
          )}
        </g>

        {/* red roses for her, in his other hand; moves with the back arm */}
        {coco && (
          <g className="char__arm-back">
            <Bouquet />
          </g>
        )}

        {/* front arm (holds the rope / hugs) */}
        <g className="char__arm-front">
          <path className="char__cloth" d="M66 78C74 79 86 82 93 84C96 85 96 90 93 90C85 90 74 89 67 88Z" />
          <circle className="char__skin" cx="96" cy="87" r="4.4" />
          {coco ? (
            <g className="char__watch">
              <path d="M88.8 82.8L88.2 90.2" />
              <circle cx="88.5" cy="86.5" r="2.5" />
              <path className="char__thread" d="M93.2 83.8L92.8 90.2" />
            </g>
          ) : (
            <path className="char__rib" d="M91.4 84.6L91 89.4" />
          )}
        </g>
      </g>
    </svg>
  );
}
