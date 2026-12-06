import { type PlayerId, type ScoreEvent, YOU } from "../../game/engine";
import { EVENT_LABELS, type Strings } from "../../i18n";

interface PlayLogProps {
  events: ScoreEvent[];
  name: (player: PlayerId) => string;
  t: Strings;
}

export function PlayLog({ events, name, t }: PlayLogProps) {
  return (
    <aside className="log" aria-label={t.plays}>
      <h2 className="log__title">{t.plays}</h2>
      {events.length === 0 ? (
        <p className="log__empty">{t.noPlays}</p>
      ) : (
        <ol className="log__list">
          {[...events].reverse().map((e) => (
            <li key={e.id} className={`log__item log__item--${e.player === YOU ? "you" : "lucho"}`}>
              <span className="log__who">{name(e.player)}</span>
              <span className="log__what">{EVENT_LABELS[e.kind]}</span>
              <span className="log__pts">{e.blocked ? t.notCounted : `+${e.points}`}</span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
