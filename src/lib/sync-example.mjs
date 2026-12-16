// Both apps start from the same saved value. A refresh is one reconciliation
// step after local edits. No clocks are involved in choosing a winner.
export function reconcile(saved, estimate, board) {
  const conflict = estimate !== saved && board !== saved && estimate !== board;
  const shared = board !== saved ? board : estimate;
  return {
    once: [estimate, board],
    oneWay: [estimate, estimate],
    twoWay: conflict ? [estimate, board] : [shared, shared],
    conflict,
  };
}

export function enableSyncExample(root, track) {
  const find = selector => root.querySelector(selector);
  const choice = find('#sync-edit');
  const outcome = find('#sync-result');
  const resolve = find('.resolve');
  const saved = 'Bay 1';
  const scenarios = {
    estimate: ['Bay 2', saved, 'The estimate changed. Both ongoing connections send Bay 2 to the crew. The one-time import leaves the crew at Bay 1.'],
    board: [saved, 'Bay 3', 'The dispatcher changed the job. One-way sync overwrites that edit with Bay 1. Two-way sync sends Bay 3 back to the estimate.'],
    both: ['Bay 2', 'Bay 3', 'Both people edited the same field. The two-way connection holds dispatch until someone confirms the bay.']
  };
  function render(confirmed) {
    const [estimate, board, explanation] = scenarios[choice.value];
    const result = reconcile(saved, estimate, board);
    for (const key of ['once', 'oneWay', 'twoWay']) {
      const cells = root.querySelectorAll('[data-rule="' + key + '"] td');
      result[key].forEach((value, i) => {
        const final = key === 'twoWay' && confirmed ? confirmed : value;
        cells[i].textContent = final;
        cells[i].classList.toggle('written', final !== [estimate, board][i]);
      });
    }
    find('#sync-state').textContent = result.conflict && !confirmed ? 'On hold' : 'In sync';
    find('#sync-example-json').textContent = JSON.stringify({
      job: 42, last_agreed_bay: saved, estimate_bay: estimate, job_board_bay: board
    }, null, 2);
    resolve.hidden = !result.conflict || !!confirmed;
    find('#sync-reset').hidden = !confirmed;
    outcome.textContent = confirmed
      ? 'You confirmed ' + confirmed + '. Both apps now show it in the two-way example. The crew can leave.'
      : explanation;
  }
  choice.addEventListener('change', () => {
    render();
    track('sync_changed');
    if (choice.value === 'both') track('sync_conflict');
  });
  for (const button of resolve.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      render(button.value);
      find('#sync-reset').focus();
      track('sync_resolved');
    });
  }
  find('#sync-reset').addEventListener('click', () => {
    render();
    resolve.querySelector('button').focus();
  });
  render();
  find('.edit').hidden = false;
}
