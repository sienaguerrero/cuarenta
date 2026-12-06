import { type GameState, type PlayerId, LIMPIA_LIMIT, RONDA_LIMIT, WIN } from "../../game/engine";
import type { Strings } from "../../i18n";
import { Tally } from "../Tally";
import { ChicaDots } from "./ChicaDots";

interface SeatProps {
  game: GameState;
  player: PlayerId;
  name: string;
  t: Strings;
}

export function Seat({ game, player, name, t }: SeatProps) {
  const score = game.scores[player];
  return (
    <div className={`seat${game.phase === "playing" && game.turn === player ? " seat--active" : ""}`}>
      <div className="seat__head">
        <span className="seat__name">{name}</span>
        {game.dealer === player && <span className="chip chip--dealer">{t.deals}</span>}
        <ChicaDots won={game.chicas[player]} label={t.chicas} />
      </div>
      <div className="seat__score">
        <span className="seat__points">
          {score}
          <small> / 40</small>
        </span>
        <Tally score={score} t={t} />
      </div>
      <div className="seat__meta">
        <span>
          {t.carton}: {game.captured[player].length}
        </span>
        {score >= WIN ? null : score >= LIMPIA_LIMIT ? (
          <span className="chip chip--warn">{t.limitLimpia}</span>
        ) : score >= RONDA_LIMIT ? (
          <span className="chip chip--warn">{t.limitRonda}</span>
        ) : null}
      </div>
    </div>
  );
}
