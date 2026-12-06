import type { Card } from "../../game/cards";
import {
  type Capture,
  type EventKind,
  type GameState,
  type Move,
  type PlayerId,
  type ScoreEvent,
  LUCHO,
  YOU,
  capturesFor,
  evaluatePlay,
} from "../../game/engine";
import type { Mood } from "../../lucho";

export interface Option {
  capture: Capture;
  ids: string[];
  points: number;
  kinds: ScoreEvent["kind"][];
}

export interface Pending {
  move: Move;
  player: PlayerId;
  card: Card;
}

export function optionsFor(game: GameState, card: Card): Option[] {
  return capturesFor(card, game.table)
    .map((capture) => {
      const outcome = evaluatePlay(game, game.turn, card, capture);
      return {
        capture,
        ids: [...capture.base, ...capture.escalera],
        points: outcome.points,
        kinds: outcome.events.map((e) => e.kind),
      };
    })
    .sort((a, b) => b.points - a.points || b.ids.length - a.ids.length);
}

const MOODS: [EventKind[], Mood, Mood][] = [
  [["dobleRonda"], "myDobleRonda", "yourDobleRonda"],
  [["caidaEnRonda"], "myCaidaEnRonda", "yourCaidaEnRonda"],
  [["caida", "limpia"], "myCaidaLimpia", "yourCaidaLimpia"],
  [["caida"], "myCaida", "yourCaida"],
  [["limpia"], "myLimpia", "yourLimpia"],
  [["ronda"], "myRonda", "yourRonda"],
];

export function moodFor(events: ScoreEvent[]): Mood | null {
  for (const [kinds, mine, yours] of MOODS) {
    for (const p of [LUCHO, YOU]) {
      if (kinds.every((k) => events.some((e) => e.player === p && e.kind === k))) return p === LUCHO ? mine : yours;
    }
  }
  return null;
}

export function maxEventId(game: GameState) {
  return game.events.reduce((m, e) => Math.max(m, e.id), 0);
}
