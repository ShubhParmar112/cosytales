import './rose.css';

const OUTER = [0, 72, 144, 216, 288];
const INNER = [36, 108, 180, 252, 324];

/** One red rose bloom for use inside an <svg>: centred on 0,0 and about 38 units wide. */
export function Rose({ turn = 0 }: { turn?: number }) {
  return (
    <>
      <g transform={`rotate(${turn})`}>
        {OUTER.map((a) => (
          <ellipse key={a} cx="0" cy="-9.5" rx="11" ry="9.5" transform={`rotate(${a})`} className="rose__petal rose__petal--outer" />
        ))}
        {INNER.map((a) => (
          <ellipse key={a} cx="0" cy="-5.5" rx="7.6" ry="6.8" transform={`rotate(${a})`} className="rose__petal" />
        ))}
      </g>
      <circle r="6.6" className="rose__petal rose__petal--core" />
      <path d="M-4.6 1.2C-4.8 -3.4 1 -5.6 3.8 -2.6C6 0.4 2.8 4.2 -0.4 3.2C-2.8 2.2 -2 -1 0.4 -0.8" className="rose__furl" />
    </>
  );
}
