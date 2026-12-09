// Renders text, wrapping [bracketed placeholders] in the highlighted
// "to be decided" pill used across the legal page and footer.
export default function Tbd({ text }) {
  const parts = String(text).split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('[') && p.endsWith(']')
          ? <span key={i} className="wd-tbd">{p}</span>
          : p
      )}
    </>
  );
}
