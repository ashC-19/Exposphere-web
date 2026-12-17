import { textBlocks } from "@/lib/work";

/** Plain-text case-study fields as paragraphs and lists. Text only: any HTML in the record is shown as text. */
export function RichText({ text, label }: { text: string | undefined | null; label: string }) {
  return (
    <div className="flex max-w-[65ch] flex-col gap-4 text-body-lg">
      {textBlocks(text).map((block, i) =>
        block.type === "p" ? (
          <p key={i} className="whitespace-pre-line">
            {block.text}
          </p>
        ) : (
          <ul key={i} aria-label={label} className="list-disc space-y-2 pl-6 marker:text-gold-dark">
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
