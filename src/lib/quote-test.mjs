export function scoreTrial(protocol, results) {
  const pairs = [];
  const keys = ['short', 'rules'];
  const scores = keys.map(key => ({ key, passed: 0, correct: 0, asked: 0, first: 0, firstPairs: 0, startsAsk: 0, extra: 0 }));
  for (let i = 0; i < protocol.cases.length; i += 3) {
    const rows = protocol.cases.slice(i, i + 3).map((item, j) => {
      const answers = keys.map(key => results.answers[key][i + j].trim());
      const hits = answers.map(a => a === item.expected);
      return { ...item, answers, hits };
    });
    scores.forEach((score, n) => {
      const leading = rows.map(row => row.answers[n].split(/\s+/)[0]);
      score.first += rows.filter((row,j) => leading[j] === row.expected).length;
      score.firstPairs += Number(leading[0] === 'KEEP' && leading[1] === 'CHANGE');
      score.startsAsk += leading.filter(word => word === 'ASK').length;
      score.extra += rows.filter((row,j) => row.answers[n] !== leading[j]).length;
      score.passed += Number(rows[0].hits[n] && rows[1].hits[n]);
      score.asked += Number(rows[2].hits[n]);
      score.correct += rows.filter(row => row.hits[n]).length;
    });
    pairs.push(rows);
  }
  return { pairs, scores };
}
