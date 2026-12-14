// A trial still needs independent verification. This compares routine staff
// minutes after a hypothetical rollout, excluding setup and trial checks.
export function pilotTime(total,reviewed,reviewSeconds,prepSeconds){
  const values=[total,reviewed,reviewSeconds,prepSeconds];
  if(!values.every(Number.isSafeInteger)||total<=0||total>100000||reviewed<0||reviewed>total||
     reviewSeconds<=0||reviewSeconds>3600||prepSeconds<0||prepSeconds>3600){
    throw new RangeError('Check the batch and review durations.');
  }
  const manual=total*reviewSeconds;
  const assisted=total*prepSeconds+reviewed*reviewSeconds;
  return {manual,assisted,saved:manual-assisted,limit:(manual-reviewed*reviewSeconds)/total};
}
