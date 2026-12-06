import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Card, byRank } from "../game/cards";
import { chooseMove } from "../game/ai";
import {
  type GameState,
  type Move,
  type PlayerId,
  type ScoreEvent,
  LUCHO,
  YOU,
  applyMove,
  nextChica,
  nextHand,
} from "../game/engine";
import { type Lang, STRINGS } from "../i18n";
import { type Line, type Mood, pickLine } from "../lucho";
import { LuchoBadge } from "./Lucho";
import { CardBack, CardFace } from "./PlayingCard";
import { Chooser } from "./mesa/Chooser";
import { Felt } from "./mesa/Felt";
import { type Option, type Pending, maxEventId, moodFor, optionsFor } from "./mesa/helpers";
import { PlayLog } from "./mesa/PlayLog";
import { Result } from "./mesa/Result";
import { Seat } from "./mesa/Seat";
import { Toast } from "./mesa/Toast";

const LUCHO_DELAY = 1100;
const DROP_DELAY = 420;
const CAPTURE_DELAY = 950;
const TOAST_MS = 2000;
const SPEECH_MS = 3600;
const RESULT_DELAY = 1300;

interface MesaProps {
  initial: GameState;
  lang: Lang;
  resumed: boolean;
  onChange: (game: GameState) => void;
  onNewMesa: () => void;
}

export function Mesa({ initial, lang, resumed, onChange, onNewMesa }: MesaProps) {
  const t = STRINGS[lang];
  const [game, setGame] = useState(initial);
  const [pending, setPending] = useState<Pending | null>(null);
  const [choosing, setChoosing] = useState<{ card: Card; options: Option[] } | null>(null);
  const [preview, setPreview] = useState<string[]>([]);
  const [toast, setToast] = useState<{ key: number; events: ScoreEvent[] } | null>(null);
  const [speech, setSpeech] = useState<{ key: number; line: Line } | null>(null);
  const [showResult, setShowResult] = useState(initial.phase !== "playing");
  const seen = useRef(resumed ? maxEventId(initial) : 0);
  const speechKey = useRef(0);

  const say = useCallback((mood: Mood, onlyIfQuiet = false) => {
    speechKey.current += 1;
    const next = { key: speechKey.current, line: pickLine(mood, Math.random) };
    setSpeech((current) => (onlyIfQuiet && current ? current : next));
  }, []);

  useEffect(() => {
    say(resumed ? "resume" : "greet");
  }, [resumed, say]);

  useEffect(() => {
    onChange(game);
  }, [game, onChange]);

  useEffect(() => {
    if (game.phase !== "playing" || game.turn !== LUCHO || pending) return;
    if (Math.random() < 0.18) say("think", true);
    const id = setTimeout(() => {
      const move = chooseMove(game, Math.random);
      const card = game.hands[LUCHO].find((c) => c.id === move.cardId)!;
      setPending({ move, player: LUCHO, card });
    }, LUCHO_DELAY);
    return () => clearTimeout(id);
  }, [game, pending, say]);

  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(
      () => {
        setGame((g) => applyMove(g, pending.move));
        setPending(null);
      },
      pending.move.capture ? CAPTURE_DELAY : DROP_DELAY,
    );
    return () => clearTimeout(id);
  }, [pending]);

  useEffect(() => {
    const fresh = game.events.filter((e) => e.id > seen.current && e.kind !== "carton");
    seen.current = maxEventId(game);
    if (fresh.length > 0) {
      setToast({ key: seen.current, events: fresh });
      const mood = moodFor(fresh);
      if (mood) say(mood);
    }
    if (game.phase === "playing") {
      setShowResult(false);
      return;
    }
    const outcome: Mood =
      game.phase === "handOver"
        ? "count"
        : game.phase === "mesaOver"
          ? game.zapateria
            ? game.mesaWinner === LUCHO ? "zapateroYou" : "zapateroMe"
            : game.mesaWinner === LUCHO ? "winMesa" : "loseMesa"
          : game.chicaWinner === LUCHO ? "winChica" : "loseChica";
    const id = setTimeout(() => {
      say(outcome);
      setShowResult(true);
    }, fresh.length > 0 ? RESULT_DELAY : 300);
    return () => clearTimeout(id);
  }, [game, say]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!speech) return;
    const id = setTimeout(() => setSpeech(null), SPEECH_MS);
    return () => clearTimeout(id);
  }, [speech]);

  const handRef = useRef<HTMLDivElement>(null);
  const chooserOpener = useRef<HTMLButtonElement | null>(null);

  const closeChooser = useCallback(() => {
    setChoosing(null);
    setPreview([]);
    chooserOpener.current?.focus();
  }, []);

  useEffect(() => {
    if (!choosing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChooser();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choosing, closeChooser]);

  const myTurn = game.phase === "playing" && game.turn === YOU && !pending;
  const myHand = useMemo(
    () => game.hands[YOU].filter((c) => c.id !== pending?.card.id).sort(byRank),
    [game.hands, pending],
  );
  const luchoCount = game.hands[LUCHO].length - (pending?.player === LUCHO ? 1 : 0);
  const takenIds = new Set(
    pending?.move.capture ? [...pending.move.capture.base, ...pending.move.capture.escalera] : preview,
  );

  const play = (move: Move, card: Card) => {
    setChoosing(null);
    setPreview([]);
    setPending({ move, player: YOU, card });
    handRef.current?.focus();
  };

  const pick = (card: Card, button: HTMLButtonElement) => {
    if (!myTurn) return;
    const options = optionsFor(game, card);
    if (options.length <= 1) play({ cardId: card.id, capture: options[0]?.capture ?? null }, card);
    else {
      chooserOpener.current = button;
      setChoosing({ card, options });
    }
  };

  const hoverCard = (card: Card | null) => {
    if (!myTurn || choosing) return;
    setPreview(card ? optionsFor(game, card)[0]?.ids ?? [] : []);
  };

  const advance = () => {
    setShowResult(false);
    if (game.phase === "handOver") setGame(nextHand(game, Math.random));
    else if (game.phase === "chicaOver") setGame(nextChica(game, Math.random));
    else onNewMesa();
  };

  const name = (p: PlayerId) => (p === YOU ? t.you : t.lucho);


return (
  <div className="mesa">
    <section className="row row--lucho" aria-label={t.lucho}>
      <LuchoBadge
        line={speech?.line ?? null}
        lineKey={speech?.key ?? 0}
        lang={lang}
        thinking={game.phase === "playing" && game.turn === LUCHO && !pending}
      />
      <div className="hand hand--lucho" role="img" aria-label={`${t.lucho}: ${luchoCount}`}>
        {Array.from({ length: luchoCount }, (_, i) => (
          <CardBack key={i} size="md" />
        ))}
      </div>
      <Seat game={game} player={LUCHO} name={name(LUCHO)} t={t} />
    </section>

    <Felt game={game} pending={pending} takenIds={takenIds} lang={lang} t={t}>
      {toast && <Toast key={toast.key} events={toast.events} name={name} lang={lang} t={t} />}
    </Felt>

    <section className="row row--you" aria-label={t.you}>
      <Seat game={game} player={YOU} name={name(YOU)} t={t} />
        <div className="you">
          <p className={`turn${myTurn ? " turn--you" : ""}`} aria-live="polite">
            {game.phase !== "playing" ? " " : myTurn ? t.yourTurn : pending?.player === YOU ? " " : t.luchoTurn}
          </p>
          <div className="hand hand--you" ref={handRef} tabIndex={-1}>
            {myHand.map((c) => {
              const options = myTurn ? optionsFor(game, c) : [];
              const caida = options[0]?.kinds.some((k) => k === "caida" || k === "caidaEnRonda");
              const tag = caida ? "caida" : options.length ? "takes" : null;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`hand__card${choosing?.card.id === c.id ? " hand__card--chosen" : ""}`}
                  disabled={!myTurn}
                  onClick={(e) => pick(c, e.currentTarget)}
                  onMouseEnter={() => hoverCard(c)}
                  onMouseLeave={() => hoverCard(null)}
                  onFocus={() => hoverCard(c)}
                  onBlur={() => hoverCard(null)}
                >
                  <CardFace card={c} lang={lang} />
                  {tag && <span className={`hand__tag hand__tag--${tag}`}>{tag === "caida" ? t.caidaTag : "+"}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {choosing && (
        <Chooser
          options={choosing.options}
          table={game.table}
          lang={lang}
          t={t}
          onPlay={(capture) => play({ cardId: choosing.card.id, capture }, choosing.card)}
          onPreview={setPreview}
          onCancel={closeChooser}
        />
      )}

      <PlayLog events={game.events} name={name} t={t} />

      {showResult && game.phase !== "playing" && <Result game={game} name={name} t={t} onAdvance={advance} />}
    </div>
  );
}
