// Check the shape of an attributed click in an Insights Send Events body.
// This is an emission check, not proof of ingestion or attribution to the
// actual search response.
export function hasAttributedClick(body) {
  let payload;
  try { payload = JSON.parse(body); }
  catch { return false; }
  if (!Array.isArray(payload?.events)) return false;

  const nonEmptyString = value => typeof value === 'string' && value.trim().length > 0;
  return payload.events.some(event =>
    event?.eventType === 'click' &&
    nonEmptyString(event.eventName) &&
    nonEmptyString(event.index) &&
    nonEmptyString(event.userToken) &&
    nonEmptyString(event.queryID) &&
    Array.isArray(event.objectIDs) && event.objectIDs.length > 0 &&
    event.objectIDs.every(nonEmptyString) &&
    Array.isArray(event.positions) && event.positions.length === event.objectIDs.length &&
    event.positions.every(position => Number.isInteger(position) && position >= 1)
  );
}
