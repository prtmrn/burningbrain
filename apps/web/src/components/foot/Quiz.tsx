'use client';

// foot/Quiz.tsx — Quiz foot : dix questions à quatre choix.
import { createQuiz, refLabel, type Question } from '../../foot/quiz';
import { isOver } from '../../foot/rounds';
import { RoundGame, type RoundPlay } from './Rounds';

function ask({ db, lang, t }: RoundPlay<Question>, q: Question): string {
  const [a, b] = q.about.map((r) => refLabel(db, r, lang));
  return t(q.kind === 'won' ? `foot.quiz.won.${q.about[0]!.slice(2)}` : `foot.quiz.${q.kind}`, { a: a ?? '', b: b ?? '' });
}

export function Quiz() {
  return (
    <RoundGame<Question>
      id="foot-quiz"
      create={createQuiz}
      prompt={(p, q) => <h1 data-testid="foot-question">{ask(p, q)}</h1>}
      options={({ db, lang, game }, q) =>
        q.options.map((r) => refLabel(db, r, lang) + (q.kind === 'born' && game.choice !== null ? `, ${db.byId.get(Number(r.slice(2)))?.born}` : ''))
      }
      note={(p, q) => (isOver(p.game) ? ask(p, q) : '')}
    />
  );
}
