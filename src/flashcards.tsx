import { useState } from "react";
import { Arrow, Cards, Check } from "./icons";
import { useText } from "./prefs";
import "./flashcards.css";

export type Deck = { title: string; cards: { front: string; back: string }[] };

export function DeckSkeleton() {
  const t = useText();
  return (
    <section className="fc-deck fc-loading" role="status" aria-busy="true">
      <div className="fc-head">
        <span>
          <Cards size={17} />
          {t("Kartlar hazırlanıyor…", "Kartlar hazırlanır…")}
        </span>
        <i />
      </div>
      <progress aria-hidden="true" />
      <div className="fc-stage" aria-hidden="true">
        <div className="fc-face">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="fc-actions" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="fc-foot" aria-hidden="true">
        <i />
      </div>
    </section>
  );
}

export function Flashcards({ deck }: { deck: Deck }) {
  const t = useText();
  const [index, move] = useState(0);
  const [back, flip] = useState(false);
  const [known, mark] = useState<Set<number>>(() => new Set());
  const [review, setReview] = useState<number[] | null>(null);
  const order = review ?? deck.cards.map((_, i) => i);
  const current = order[index]!;
  const card = deck.cards[current]!;
  const mastered = known.has(current);
  const remaining = deck.cards.length - known.size;
  function go(i: number) {
    flip(false);
    move(i);
  }
  const hint = back
    ? t("Ön yüze dön", "Ön üzə qayıt")
    : t("Kartı çevir", "Kartı çevir");
  return (
    <section className="fc-deck" aria-label={deck.title}>
      <div className="fc-head">
        <span>
          <Cards size={17} />
          {deck.title}
        </span>
        <span aria-live="polite">
          {index + 1} / {order.length}
        </span>
      </div>
      <progress
        value={index + 1}
        max={order.length}
        aria-label={t("Kart sırası", "Kart sırası")}
      />
      <button
        type="button"
        className="fc-stage"
        aria-pressed={back}
        onClick={() => flip(!back)}
      >
        <span
          key={current}
          className={"fc-rotor" + (back ? " fc-flipped" : "")}
        >
          {[false, true].map((reverse) => (
            <span
              key={String(reverse)}
              aria-hidden={back !== reverse}
              className={"fc-face" + (reverse ? " fc-back" : "")}
            >
              <span>
                {reverse ? t("Arka yüz", "Arxa üz") : t("Ön yüz", "Ön üz")}
              </span>
              <span dir="auto">{reverse ? card.back : card.front}</span>
              <span>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 10a8 8 0 0 1 14-3l2 3m0-5v5h-5M20 14a8 8 0 0 1-14 3l-2-3m0 5v-5h5" />
                </svg>
                {hint}
              </span>
            </span>
          ))}
        </span>
      </button>
      <div className="fc-actions">
        <button
          type="button"
          aria-label={t("Önceki kart", "Əvvəlki kart")}
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <Arrow direction="left" />
        </button>
        <button
          type="button"
          aria-pressed={mastered}
          onClick={() => {
            const next = new Set(known);
            if (mastered) next.delete(current);
            else next.add(current);
            mark(next);
          }}
        >
          <Check />
          {mastered ? t("Öğrendim", "Öyrəndim") : t("Biliyorum", "Bilirəm")}
        </button>
        <button
          type="button"
          aria-label={t("Sonraki kart", "Növbəti kart")}
          disabled={index === order.length - 1}
          onClick={() => go(index + 1)}
        >
          <Arrow direction="right" />
        </button>
      </div>
      <div className="fc-foot">
        <span aria-live="polite">
          {known.size} / {deck.cards.length} {t("öğrenildi", "öyrənildi")}
        </span>
        {remaining > 0 && remaining < deck.cards.length && (
          <button
            type="button"
            onClick={() => {
              setReview(
                deck.cards.map((_, i) => i).filter((i) => !known.has(i)),
              );
              go(0);
            }}
          >
            {t("Kalanları tekrarla", "Qalanları təkrarla")}
          </button>
        )}
        {(review || index === order.length - 1 || !remaining) && (
          <button
            type="button"
            onClick={() => {
              setReview(null);
              if (!remaining) mark(new Set());
              go(0);
            }}
          >
            {t("Baştan başla", "Yenidən başla")}
          </button>
        )}
      </div>
    </section>
  );
}
