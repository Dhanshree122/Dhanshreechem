/** The 12-column grid every section snaps to, drawn as hairlines across the whole site. */
export default function GridLines() {
  return (
    <div className="gridlines" aria-hidden="true">
      <div className="wrap grid12">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}
