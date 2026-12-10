import { formatReportValue, getReportTables, type ExportReport, type ReportTable } from '../data/reportData';

type OccupancyItem = { name: string; value: number };

export function PrintableReport({ report, occupancy }: { report: ExportReport; occupancy: OccupancyItem[] }) {
  const [details, summary, ...tables] = getReportTables(report);
  const totalUnits = occupancy.reduce((total, item) => total + item.value, 0);

  return (
    <article className="report-print" aria-label={`${report.reportName} report`}>
      <header>
        <p>{report.title}</p>
        <h1>{report.reportName} Report</h1>
      </header>
      <div className="report-print-overview">
        <PrintableTable table={details} />
        <PrintableTable table={summary} />
      </div>
      <section className="report-print-occupancy" aria-label="Occupancy breakdown">
        <h2>Occupancy breakdown</h2>
        <dl>
          {occupancy.map(item => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>
                <span className="report-print-meter" aria-hidden="true">
                  <span style={{ width: `${totalUnits ? item.value / totalUnits * 100 : 0}%` }} />
                </span>
                <span>{formatReportValue(item.value)} units</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {tables.map(table => <PrintableTable key={table.title} table={table} />)}
    </article>
  );
}

function PrintableTable({ table }: { table: ReportTable }) {
  return (
    <table>
      <colgroup>{table.headers.map(heading => (
        <col key={heading} className={heading === 'Tower' ? 'report-print-tower-column' : heading === 'Field' ? 'report-print-field-column' : undefined} />
      ))}</colgroup>
      <thead>
        <tr><th className="report-print-table-title" colSpan={table.headers.length}>{table.title}</th></tr>
        <tr>{table.headers.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr>
      </thead>
      <tbody>
        {table.rows.map((row, index) => (
          <tr key={index}>{row.map((value, column) => <td key={column}>{formatReportValue(value)}</td>)}</tr>
        ))}
        {table.rows.length === 0 && <tr><td colSpan={table.headers.length}>No records match the selected filters.</td></tr>}
      </tbody>
    </table>
  );
}
