/* Texte qui roule au survol (classe .rl de la maquette). */
export function Roll({ children }: { children: string }) {
  return (
    <span className="rl">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

/* Titre découpé en mots, animés un par un dans un bloc .anim. */
export function Words({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="w">
            <span style={{ animationDelay: `${(0.15 + i * 0.12).toFixed(2)}s` }}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  );
}
