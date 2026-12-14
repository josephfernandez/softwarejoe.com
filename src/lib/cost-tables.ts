// Allow the container query to stack long amounts without duplicating data.
export function formatCostTables(results: HTMLElement) {
  for (const table of results.querySelectorAll('table')) {
    const headings = table.tHead!.rows[0].cells;
    let wide = false;
    for (const cell of table.querySelectorAll('td')) {
      cell.dataset.label = headings[cell.cellIndex].textContent!.trim();
      if (cell.textContent!.length > 8) wide = true;
    }
    table.toggleAttribute('data-wide', wide);
  }
}
