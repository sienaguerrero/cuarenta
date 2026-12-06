import type { Card } from "../../game/cards";
import type { Capture } from "../../game/engine";
import { EVENT_LABELS, type Lang, type Strings } from "../../i18n";
import { CardFace } from "../PlayingCard";
import type { Option } from "./helpers";

interface ChooserProps {
  options: Option[];
  table: Card[];
  lang: Lang;
  t: Strings;
  onPlay: (capture: Capture) => void;
  onPreview: (ids: string[]) => void;
  onCancel: () => void;
}

export function Chooser({ options, table, lang, t, onPlay, onPreview, onCancel }: ChooserProps) {
  return (
    <div className="chooser" role="dialog" aria-label={t.choose}>
      <p className="chooser__title">{t.choose}</p>
      <div className="chooser__options">
        {options.map((o, i) => {
          const cards = o.ids.map((id) => table.find((c) => c.id === id)!);
          return (
            <button
              key={i}
              type="button"
              className="chooser__option"
              onClick={() => onPlay(o.capture)}
              onMouseEnter={() => onPreview(o.ids)}
              onFocus={() => onPreview(o.ids)}
              onMouseLeave={() => onPreview([])}
              autoFocus={i === 0}
            >
              <span className="chooser__cards">
                {cards.map((c) => (
                  <CardFace key={c.id} card={c} lang={lang} size="sm" />
                ))}
              </span>
              <span className="chooser__info">
                {t.takes(cards.length + 1)}
                {o.kinds.map((k) => (
                  <span key={k} className="chip chip--event">
                    {EVENT_LABELS[k]}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="link-button" onClick={onCancel}>
        {t.cancel}
      </button>
    </div>
  );
}
