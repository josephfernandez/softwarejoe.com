(() => {
  const root = document.getElementById('excel-decision');
  if (!root) return;
  const fields = [...root.querySelectorAll('select')];
  const title = root.querySelector('#sheet-choice');
  const reason = root.querySelector('#sheet-reason');
  const reset = root.querySelector('#sheet-reset');
  let completed = false;
  function decide(purpose, failure, access, trial) {
    const controls = access === 'roles' || failure === 'changes';
    if (trial === 'works' && (controls || failure !== 'none' || purpose !== 'analysis')) {
      return ['Pilot the existing app','Try one job type. Verify permissions, change history and an export before bringing over the full workbook.'];
    }
    if (controls && trial === 'gap') {
      return ['Scope a custom web app','Write down the rule the other app missed. Test that one requirement with sample records before expanding the project.'];
    }
    if (controls) {
      return ['Try a shared business app',access === 'roles' ?
        'Use two test accounts with different permissions. Verify who can see and change each record.' :
        'Try the stale approval test below. Check that an old edit cannot undo a newer decision.'];
    }
    if (failure === 'copies') return ['Keep one shared workbook','Try a single shared file and confirm both editors see the latest change.'];
    if (failure === 'fields' || purpose === 'intake') return ['Try a form first','Make essential fields required and test a duplicate. Keep the workbook as your reporting view.'];
    return ['Keep the workbook','There is no recurring problem or access restriction here to justify a migration. Revisit this when a specific failure appears.'];
  }
  function update() {
    const missing = fields.filter(el => !el.value).length;
    const result = missing ? ['Find the smallest useful change',missing + (missing === 1 ? ' question left.' : ' questions left.')] :
      decide(...fields.map(field => field.value));
    title.textContent = result[0];
    reason.textContent = result[1];
    if (!missing && !completed) {
      completed = true;
      window.gtag?.('event','spreadsheet_check_completed');
    }
  }
  reset.addEventListener('click', () => {
    fields.forEach(field => { field.selectedIndex=0; });
    update();
    fields[0].focus();
  });
  root.addEventListener('change', update);
  update();
  root.querySelector('#excel-questions').hidden = false;
  reset.hidden = false;
})();
