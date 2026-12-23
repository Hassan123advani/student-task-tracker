const COLUMNS = ["title", "description", "priority", "dueDate", "status"];

function toCell(value) {
  // A leading quote stops spreadsheets from running text such as "=1+1" as a formula.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(tasks) {
  return [COLUMNS, ...tasks.map((task) => COLUMNS.map((name) => task[name]))]
    .map((row) => row.map(toCell).join(","))
    .join("\r\n");
}

export function downloadCsv(tasks, fileName) {
  // The first character tells Excel that the file is UTF-8.
  const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(tasks)], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
