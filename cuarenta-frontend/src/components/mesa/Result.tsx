import { type GameState, type PlayerId, LUCHO, YOU } from "../../game/engine";
import type { Strings } from "../../i18n";
import { Tally } from "../Tally";
import { ChicaDots } from "./ChicaDots";

interface ResultProps {
  game: GameState;
  name: (player: PlayerId) => string;
  t: Strings;
  onAdvance: () => void;
}

export function Result({ game, name, t, onAdvance }: ResultProps) {
  return (
    <div className="result-backdrop">
      <div className="result" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className="faja" aria-hidden />
        <div className="result__body">
          <h2 id="result-title" className="result__title">
            {game.phase === "handOver"
              ? t.handOver
              : game.phase === "mesaOver"
                ? game.zapateria
                  ? t.zapateria
                  : game.mesaWinner === YOU ? t.mesaYou : t.mesaLucho
                : game.chicaWinner === YOU ? t.chicaYou : t.chicaLucho}
          </h2>
          {game.phase === "mesaOver" && game.zapateria && (
            <p className="result__sub">{game.mesaWinner === YOU ? t.zapateroLucho : t.zapateroYou}</p>
          )}
          {game.handResult && (
            <div className="result__carton">
              <p>{t.cartonLine(game.handResult.cards[YOU], game.handResult.cards[LUCHO])}</p>
              {game.handResult.leftover > 0 && <p className="fine">{t.leftover(game.handResult.leftover)}</p>}
              <p className="result__carton-win">
                {t.cartonWin(name(game.handResult.event.player), game.handResult.event.points)}
              </p>
            </div>
          )}
          <div className="result__scores">
            {[YOU, LUCHO].map((p) => (
              <div key={p} className="result__score">
                <span className="result__name">{name(p)}</span>
                <span className="result__points">{game.scores[p]}</span>
                <Tally score={game.scores[p]} t={t} />
                <ChicaDots won={game.chicas[p]} label={t.chicas} />
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={onAdvance} autoFocus>
            {game.phase === "handOver" ? t.nextHand : game.phase === "chicaOver" ? t.nextChica : t.anotherMesa}
          </button>
        </div>
      </div>
    </div>
  );
}
