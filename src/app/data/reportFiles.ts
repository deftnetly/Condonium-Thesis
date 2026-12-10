import type { Cell } from 'write-excel-file/universal-single-thread';
import { formatReportValue, getReportTables, type ExportFormat, type ExportReport, type ReportValue } from './reportData';

export async function createReportPdf(report: ExportReport): Promise<Blob> {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake.js'),
    import('pdfmake/build/vfs_fonts.js'),
  ]);
  pdfMake.addVirtualFileSystem(fonts);

  const tables = getReportTables(report).map(({ title, headers, rows }) => {
    const widths = headers.length === 6 ? ['*', 95, 54, 51, 82, 66]
      : headers.length === 5 ? ['*', 85, 56, 75, 108]
      : [155, '*'];
    const sectionTitle = [{ text: title, colSpan: headers.length, bold: true, fontSize: 11, margin: [0, 0, 0, 3] },
      ...headers.slice(1).map(() => '')];
    const columns = headers.map(text => ({ text, bold: true, fillColor: '#e5eef9' }));
    const body = rows.map(row => row.map(value => formatReportValue(value)));
    return {
      margin: [0, 0, 0, 12],
      layout: 'lightHorizontalLines',
      table: {
        widths,
        headerRows: 2,
        keepWithHeaderRows: 1,
        dontBreakRows: true,
        body: [sectionTitle, columns, ...(body.length ? body : [[
          { text: 'No records match the selected filters.', colSpan: headers.length }, ...headers.slice(1).map(() => ''),
        ]])],
      },
    };
  });

  return pdfMake.createPdf({
    info: { title: `${report.reportName} Report` },
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [34, 52, 34, 35],
    defaultStyle: { font: 'Roboto', fontSize: 9, color: '#0f172a' },
    header: {
      margin: [34, 16, 34, 0],
      stack: [
        { text: report.title, fontSize: 8, color: '#475569' },
        { text: `${report.reportName} Report`, fontSize: 15, bold: true },
      ],
    },
    footer: (page: number, count: number) => ({
      text: `Page ${page} of ${count}`, margin: [34, 8, 34, 0], fontSize: 8, color: '#475569',
    }),
    content: tables,
  }).getBlob();
}

function excelCell(value: ReportValue): Cell {
  if (typeof value === 'string') return { value, type: String, wrap: true };
  if (typeof value === 'number') return { value, format: '#,##0' };
  return { value: value.value, format: value.format === 'year' ? '0' : '0.0%' };
}

function excelHeading(value: string): Cell {
  return { value, fontWeight: 'bold', backgroundColor: '#e5eef9', wrap: true };
}

export async function createReportWorkbook(report: ExportReport): Promise<Blob> {
  const { default: writeExcelFile } = await import('write-excel-file/universal-single-thread');
  const details = report.tables.map(table => ({
    sheet: table.title,
    stickyRowsCount: 1,
    columns: table.headers.map((header, index) => ({ width: header === 'Tower' ? 48 : index === 0 ? 26 : 21 })),
    data: [table.headers.map(excelHeading), ...table.rows.map(row => row.map(excelCell))],
  }));

  return writeExcelFile([
    {
      sheet: 'Report',
      columns: [{ width: 33 }, { width: 65 }],
      data: [
        [{ value: `${report.reportName} Report`, fontWeight: 'bold', fontSize: 14 }],
        [report.title],
        [],
        ['Report Details', 'Value'].map(excelHeading),
        ...report.metadata.map(row => row.map(excelCell)),
        [],
        ['Summary', 'Value'].map(excelHeading),
        ...report.summary.map(row => row.map(excelCell)),
      ],
    },
    ...details,
  ]).toBlob();
}

function createReportCsv(report: ExportReport) {
  const rows = [[report.title], [`${report.reportName} Report`], [], ...report.metadata, [], ['Summary'], ...report.summary];
  for (const table of report.tables) rows.push([], [table.title], table.headers, ...table.rows);
  const text = rows.map(row => row.map(value => {
    const cell = formatReportValue(value, false);
    return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
  }).join(',')).join('\r\n');
  return new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8;' });
}

export async function downloadReport(report: ExportReport, format: ExportFormat) {
  const blob = format === 'pdf' ? await createReportPdf(report)
    : format === 'excel' ? await createReportWorkbook(report) : createReportCsv(report);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.filenameStem}.${format === 'excel' ? 'xlsx' : format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
