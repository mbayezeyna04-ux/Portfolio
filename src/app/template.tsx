/* Fondu d'entrée à chaque changement de page, comme dans la maquette. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page">{children}</div>;
}
