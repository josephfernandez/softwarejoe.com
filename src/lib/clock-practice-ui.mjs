import { practiceRound, ticket } from './clock-practice.mjs';

export function setupPractice(track) {
  const practice = document.getElementById('practice');
  const find = selector => practice.querySelector(selector);
  const title = find('h3');
  const answers = find('.choices');
  const feedback = find('.explanation');
  const next = find('.continue');
  const retry = find('.retry');
  const buttons = [...answers.querySelectorAll('button')];
  let round, index, missed;

  function show(focus) {
    const item = round[index];
    find('.ticket').textContent = item.label + ' · ' + (index + 1) + ' of ' + round.length;
    title.textContent = item.prompt;
    find('.instruction').textContent = item.reverse ? 'Choose the military time.' : 'Choose the AM or PM time.';
    find('.dial').hidden = false;
    find('.hour').setAttribute('transform', 'rotate(' + item.minutes / 2 + ' 50 50)');
    find('.minute').setAttribute('transform', 'rotate(' + (item.minutes % 60) * 6 + ' 50 50)');
    answers.hidden = false;
    buttons.forEach((button, i) => {
      button.disabled = false;
      button.textContent = item.options[i];
      button.removeAttribute('data-mark');
    });
    feedback.textContent = '';
    next.hidden = retry.hidden = true;
    if (focus) title.focus();
  }

  function start(items, focus = true) {
    round = items;
    index = 0;
    missed = [];
    show(focus);
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      const item = round[index];
      const correct = button.textContent === item.answer;
      if (!correct) missed.push(item);
      if (!index) track('practice_start');
      for (const b of buttons) {
        b.disabled = true;
        if (b.textContent === item.answer) b.dataset.mark = 'right';
        else if (b === button) b.dataset.mark = 'wrong';
      }
      feedback.textContent = (correct ? 'Correct. ' : 'Try this rule. ') + item.explanation;
      next.textContent = index + 1 < round.length ? 'Next order' : 'See score';
      next.hidden = false;
      feedback.focus();
    });
  }

  next.addEventListener('click', () => {
    if (index === round.length) return start(practiceRound());
    index++;
    if (index < round.length) return show(true);
    track('practice_finish');
    find('.ticket').textContent = 'Bill’s doughnut shop';
    find('.dial').hidden = answers.hidden = true;
    title.textContent = (round.length - missed.length) + ' of ' + round.length + ' correct';
    find('.instruction').textContent = missed.length
      ? 'Give the missed times another go in the opposite direction.'
      : 'Every box on time. Bill ate the evidence.';
    feedback.textContent = '';
    retry.hidden = !missed.length;
    next.textContent = 'New round';
    title.focus();
  });
  retry.addEventListener('click', () => {
    track('practice_retry');
    start(missed.map(item => ticket(item.label, item.minutes, !item.reverse, Math.floor(Math.random() * 3))));
  });
  // Opening the page at the practice link must leave a visitor’s converter input alone.
  function openLinked() {
    if (location.hash === '#practice') practice.open = true;
  }
  start(practiceRound(), false);
  practice.hidden = false;
  openLinked();
  window.addEventListener('hashchange', openLinked);
}
