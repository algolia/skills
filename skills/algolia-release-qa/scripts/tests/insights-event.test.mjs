import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasAttributedClick } from '../insights-event.mjs';

const click = {
  eventType: 'click', eventName: 'Product Clicked', index: 'products',
  userToken: 'test-user', queryID: 'test-query', objectIDs: ['sku-1'], positions: [1],
};
const body = (...events) => JSON.stringify({ events });

for (const [name, events, expected] of [
  ['valid click', [click], true],
  ['click in mixed batch', [{ eventType: 'view' }, click], true],
  ['multiple objects with matching positions', [{ ...click, objectIDs: ['sku-1', 'sku-2'], positions: [1, 2] }], true],
  ['empty query ID', [{ ...click, queryID: '' }], false],
  ['blank query ID', [{ ...click, queryID: ' ' }], false],
  ['no object IDs', [{ ...click, objectIDs: [], positions: [] }], false],
  ['empty object ID', [{ ...click, objectIDs: [''] }], false],
  ['conversion is not click', [{ ...click, eventType: 'conversion' }], false],
  ['zero position', [{ ...click, positions: [0] }], false],
  ['fractional position', [{ ...click, positions: [1.5] }], false],
  ['position count mismatch', [{ ...click, objectIDs: ['sku-1', 'sku-2'] }], false],
  ['missing positions', [{ ...click, positions: undefined }], false],
  ['missing index', [{ ...click, index: undefined }], false],
  ['missing user token', [{ ...click, userToken: undefined }], false],
  ['missing event name', [{ ...click, eventName: undefined }], false],
  ['attribution split across events', [{ ...click, objectIDs: undefined }, { ...click, queryID: undefined }], false],
  ['null event', [null], false],
  ['empty event batch', [], false],
]) {
  test(name, () => assert.equal(hasAttributedClick(body(...events)), expected));
}

test('malformed JSON', () => assert.equal(hasAttributedClick('{queryID objectIDs'), false));
test('not a Send Events envelope', () => assert.equal(hasAttributedClick(JSON.stringify(click)), false));
