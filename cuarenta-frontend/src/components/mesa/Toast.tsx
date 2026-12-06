import type { PlayerId, ScoreEvent } from "../../game/engine";
import { EVENT_GLOSS, EVENT_LABELS, type Lang, type Strings } from "../../i18n";

function byPlayer(events: ScoreEvent[]): { player: PlayerId; events: ScoreEvent[] }[] {
  const groups: { player: PlayerId; events: ScoreEvent[] }[] = [];
  for (const e of events) {
    const group = groups.find((g) => g.player === e.player);
    if (group) group.events.push(e);
    else groups.push({ player: e.player, events: [e] });
  }
  return groups;
}

interface ToastProps {
  events: ScoreEvent[];
  name: (player: PlayerId) => string;
  lang: Lang;
  t: Strings;
}

export function Toast({ events, name, lang, t }: ToastProps) {
  return (
    <div className="toast" role="status">
      {byPlayer(events).map((group) => (
        <div key={group.player} className="toast__group">
          {group.events.map((e) => (
            <div key={e.id} className={`toast__line${e.blocked ? " toast__line--blocked" : ""}`}>
              <span className="toast__label">{EVENT_LABELS[e.kind]}</span>
              <span className="toast__pts">{e.blocked ? t.notCounted : `+${e.points}`}</span>
              {lang === "en" && <span className="toast__gloss">{EVENT_GLOSS[e.kind]}</span>}
            </div>
          ))}
          <div className="toast__who">{name(group.player)}</div>
        </div>
      ))}
    </div>
  );
}
