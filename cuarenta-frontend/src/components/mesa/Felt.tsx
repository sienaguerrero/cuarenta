import type { ReactNode } from "react";
import { type GameState, DEALS_PER_HAND, YOU } from "../../game/engine";
import type { Lang, Strings } from "../../i18n";
import { CardBack, CardFace } from "../PlayingCard";
import type { Pending } from "./helpers";

interface FeltProps {
  game: GameState;
  pending: Pending | null;
  takenIds: Set<string>;
  lang: Lang;
  t: Strings;
  children?: ReactNode;
}

export function Felt({ game, pending, takenIds, lang, t, children }: FeltProps) {
  return (
    <section className="rim" aria-label={t.table}>
      <div className="felt">
        <div className="felt__status">
          <span>{t.deal(Math.max(game.deal, 1), DEALS_PER_HAND)}</span>
          <span>{t.deckLeft(game.deck.length)}</span>
        </div>
        <div className="felt__body">
          <div className="deck" aria-hidden>
            {game.deck.length > 0 ? <CardBack size="md" /> : <div className="deck__empty" />}
            {game.deck.length > 10 && <CardBack size="md" className="deck__under" />}
          </div>
          <div className="table-cards">
            {game.table.length === 0 && !pending && <p className="felt__empty">{t.emptyTable}</p>}
            {game.table.map((c) => (
              <div
                key={c.id}
                className={[
                  "slot",
                  takenIds.has(c.id) ? (pending ? "slot--taken" : "slot--preview") : "",
                  game.lastDrop?.cardId === c.id ? "slot--fresh" : "",
                ].join(" ")}
              >
                <CardFace card={c} lang={lang} />
              </div>
            ))}
            {pending && (
              <div className={`slot slot--incoming slot--from-${pending.player === YOU ? "you" : "lucho"}`}>
                <CardFace card={pending.card} lang={lang} />
              </div>
            )}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
