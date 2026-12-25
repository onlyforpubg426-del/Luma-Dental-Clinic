/** The sheet has four equal columns and follows the treatment catalog order. */
export default function TreatmentArt({ id, className = "" }) {
  const col = id % 4;
  const row = Math.floor(id / 4);
  return (
    <i
      aria-hidden="true"
      className={"glassArt " + className}
      style={{
        backgroundPosition: (col * 100) / 3 + "% " + (row * 100) / 3 + "%",
      }}
    />
  );
}
