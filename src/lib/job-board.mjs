// A local simulation. The saved job and the installer's open copy can diverge.
export const original = { revision: 3, approved: 3, screen: 3, booked: null };
export const price = version => version === 3 ? '$900' : '$1,020';

export function act(job, action) {
  const { revision, approved, screen, booked } = job;
  const result = (outcome, message, changes = {}) => ({
    outcome, message, job: { ...job, ...changes }
  });
  switch (action) {
    case 'resend':
      return result('duplicate', revision === 3
        ? 'Order 1842 is already here. The second copy went to the same job.'
        : 'The original order came back. Kept the $1,020 revision and skipped the duplicate.');
    case 'edit':
      if (revision === 4) return result('repeat', 'The shelf is already included.');
      return result('revised', (booked ? 'I released the old slot. ' : '') +
        'The $900 approval stays with version 3. Try booking from the installer’s old screen.',
        { revision: 4, booked: null });
    case 'approve':
      if (approved === revision) return result('repeat', 'The current version already has approval.');
      return result('approved', screen === revision
        ? 'The customer approved $1,020. The installer can book now.'
        : 'The customer approved $1,020. Refresh the installer’s screen to see the new price.',
        { approved: revision });
    case 'refresh':
      return result('refreshed', revision === approved
        ? 'The installer sees the approved price. Try booking now.'
        : 'The installer sees the shelf. The new price still needs approval.', { screen: revision });
    case 'book':
      if (screen !== revision) return result('stale',
        'Booking stopped. The installer saw $900, but the office saved $1,020. Refresh to see the change.');
      if (approved !== revision) return result('pending',
        'Booking stopped. The customer approved $900. Try approving $1,020 as the customer.');
      if (booked === revision) return result('repeat', 'Already booked. The crew still has one visit.');
      return result('booked', 'One visit booked at ' + price(revision) + '. ' +
        (revision === 3 ? 'Now add the shelf and see what happens to the booking.' :
          'The office, customer and installer agree on version 4.'), { booked: revision });
    default:
      throw new RangeError('Unknown job action');
  }
}
