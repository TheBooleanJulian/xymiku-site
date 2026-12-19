import type { FanartPiece } from "@/lib/types";
import { FANART_MAILTO, INSTAGRAM_URL } from "@/lib/site";

const KIND_LABEL: Record<FanartPiece["kind"], string> = {
  fanart: "FANART",
  commission: "COMMISSIONED",
};

function positionClass(position?: FanartPiece["objectPosition"]) {
  return position === "top"
    ? "object-top"
    : position === "bottom"
      ? "object-bottom"
      : "object-center";
}

function FanartCard({ piece }: { piece: FanartPiece }) {
  const isCommission = piece.kind === "commission";

  return (
    <article className="group flex flex-col overflow-hidden border border-cyan/15 bg-deep/40 transition-colors hover:border-cyan/50">
      <div className="relative aspect-[4/5] overflow-hidden bg-deep">
        {piece.imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={piece.imageSrc}
            alt={piece.imageAlt}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover ${positionClass(piece.objectPosition)}`}
          />
        ) : (
          <div className="absolute inset-0 scan-grid opacity-40" aria-hidden="true" />
        )}
        <span
          aria-hidden="true"
          className="absolute top-2 left-2 h-3 w-3 border-t border-l border-cyan/50"
        />
        <span
          aria-hidden="true"
          className={`absolute bottom-2 right-2 h-3 w-3 border-b border-r ${
            isCommission ? "border-signal/60" : "border-cyan/50"
          }`}
        />
        <span
          className={`absolute left-3 top-3 border bg-black/75 px-2 py-0.5 font-technical text-[9px] tracking-[0.2em] ${
            isCommission ? "border-signal/50 text-signal" : "border-cyan/40 text-cyan"
          }`}
        >
          {KIND_LABEL[piece.kind]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-display text-base font-bold leading-tight text-ink">{piece.title}</h3>
        <p className="font-technical text-[11px] tracking-[0.08em] text-mute">
          BY{" "}
          {piece.artistUrl ? (
            <a
              href={piece.artistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan underline-offset-2 hover:underline"
            >
              {piece.artist}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <span className="text-ink">{piece.artist}</span>
          )}
          {piece.year ? <span> · {piece.year}</span> : null}
        </p>
        {piece.note && (
          <p className="font-technical text-[11px] leading-relaxed text-mute">{piece.note}</p>
        )}
      </div>
    </article>
  );
}

export function FanartShowcase({ pieces }: { pieces: FanartPiece[] }) {
  const hasPieces = pieces.length > 0;

  return (
    <section id="fanart" className="border-b border-cyan/15 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="font-technical text-[11px] tracking-[0.3em] text-cyan">
              <span aria-hidden="true">◆ </span>HUMAN-MADE SIGNAL //
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              FANART <span className="text-cyan">&amp;</span> ART COMMS
            </h2>
            <p className="mt-2 max-w-md font-technical text-sm text-mute">
              Drawings by people, credited to the people who made them.
            </p>
          </div>

          <div className="hud-corners border border-cyan/20 bg-deep/40 p-5">
            <p className="font-technical text-[10px] tracking-[0.25em] text-signal">
              HUMAN HANDS // HUMAN HOURS
            </p>
            <p className="mt-3 font-technical text-xs leading-relaxed text-mute sm:text-sm">
              Generative tools are part of my kit. They are not a stand-in for the years of
              practice, taste and intent a human artist puts into a piece. Everything here is
              drawn, inked or painted by a person
              {hasPieces
                ? " — fanart and art I have commissioned —"
                : " — fanart and art I commission —"}{" "}
              and shown with credit and a link back to the artist.
            </p>
          </div>
        </div>

        {hasPieces ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pieces.map((piece) => (
              <FanartCard key={piece.id} piece={piece} />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center gap-2 border border-dashed border-cyan/20 bg-deep/30 px-6 py-12 text-center">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan/50 pulse-dot" />
            <p className="font-display text-sm font-bold tracking-[0.15em] text-cyan/80">
              THE ART WALL OPENS SOON
            </p>
            <p className="max-w-md font-technical text-[11px] leading-relaxed text-mute">
              First fanart pieces and artist commissions are being collected. Every piece will
              appear here with the artist&apos;s name and a link back to them.
            </p>
          </div>
        )}

        <div className="mt-10 flex flex-col justify-between gap-5 border border-cyan/20 bg-deep/40 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-technical text-[10px] tracking-[0.25em] text-cyan">
              <span aria-hidden="true">◆ </span>ART COMMS // OPEN CHANNEL
            </p>
            <p className="mt-2 max-w-xl font-technical text-xs leading-relaxed text-mute sm:text-sm">
              Drew something Miku? Open for commissions, or know an artist who should be here?
              Send it in — fanart, commissions and collabs are always welcome.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a
              href={FANART_MAILTO}
              className="border border-cyan bg-cyan px-5 py-3 font-display text-xs font-bold tracking-[0.15em] text-black transition-transform hover:scale-[1.02]"
            >
              SEND ART / COMM
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-cyan/30 px-5 py-3 font-technical text-xs tracking-[0.15em] text-cyan transition-colors hover:border-cyan hover:bg-cyan/10"
            >
              INSTAGRAM
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
