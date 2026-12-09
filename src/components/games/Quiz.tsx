import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { quiz } from '../../config/personalization';
import { Character } from '../characters/Character';
import { sfx } from '../../utils/audio';

export function Quiz() {
  const questions = useMemo(() => quiz.questions.filter((q) => q.enabled), []);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions.length) return <p>Add a few questions in the config to play.</p>;

  const q = questions[index];
  const isRight = (i: number) => q.correct === 'any' || q.correct === i;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (isRight(i)) {
      setScore((s) => s + 1);
      sfx('chime');
    } else sfx('tick');
  };

  const next = () => {
    if (index + 1 >= questions.length) setFinished(true);
    else {
      setIndex(index + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const ratio = score / questions.length;
    const line = ratio === 1 ? quiz.results.perfect : ratio >= 0.6 ? quiz.results.good : quiz.results.low;
    return (
      <div className="quiz quiz--done" role="status">
        <div className="quiz__pair" aria-hidden="true">
          <Character who="coco" />
          <Character who="daisy" className="quiz__daisy" />
        </div>
        <p className="quiz__score">
          {score} out of {questions.length}
        </p>
        <p className="quiz__line">{line}</p>
        <button type="button" className="btn btn--ghost" onClick={restart}>
          <RotateCcw aria-hidden="true" /> Take it again
        </button>
      </div>
    );
  }

  return (
    <div className="quiz">
      <p className="quiz__progress">
        Question {index + 1} of {questions.length}
      </p>
      <h3 className="quiz__q" id={`quiz-q-${index}`}>
        {q.question}
      </h3>
      <div className="quiz__options" role="group" aria-labelledby={`quiz-q-${index}`}>
        {q.options.map((opt, i) => {
          const state = picked === null ? '' : isRight(i) && (q.correct !== 'any' || picked === i) ? 'is-right' : picked === i ? 'is-wrong' : 'is-dim';
          return (
            <button key={i} type="button" className={`quiz__opt ${state}`} onClick={() => choose(i)} aria-disabled={picked !== null}>
              {opt}
            </button>
          );
        })}
      </div>
      <div className="quiz__feedback" aria-live="polite">
        {picked !== null && (
          <>
            <p>{isRight(picked) ? q.right : q.wrong}</p>
            <button type="button" className="btn" onClick={next}>
              {index + 1 >= questions.length ? 'See my result' : 'Next question'} <ArrowRight aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
