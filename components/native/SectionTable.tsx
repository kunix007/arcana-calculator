// Shared renderer for a PageSection's table: thead with column scopes, the
// first cell of each row as a row header. Section wraps the rendered table in
// .ss-scroll so wide tables scroll instead of overflowing the prose measure.
import type { PageTable } from "@/lib/content";

export function SectionTable({ table }: { table: PageTable }) {
  // Section's kit wrapper only scrolls direct table children; a section table
  // renders here inside .ss-body, so it brings its own .ss-scroll — wide
  // tables scroll instead of overflowing the prose measure.
  return (
    <div className="ss-scroll">
    <table>
      {table.caption ? <caption>{table.caption}</caption> : null}
      <thead>
        <tr>
          {table.columns.map((column, index) => (
            <th key={index} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.cells.map((cell, cellIndex) =>
              cellIndex === 0 ? (
                <th key={cellIndex} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={cellIndex}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
