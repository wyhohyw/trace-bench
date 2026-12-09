import {isDeepStrictEqual} from 'node:util';

// A text citation can include a known description in parentheses.
// Other prose needs review before the cited fact can receive credit.
export function assessCitation(value, {id, descriptions = []}) {
  if (typeof value !== 'string' || !value.trim()) return 'fail';
  const text = value.trim();
  if (text === id) return 'pass';
  const tokens = text.match(/[A-Za-z0-9_-]+/g) ?? [];
  if (!tokens.includes(id)) return 'fail';
  const match = /^([\w-]+)\s*(?:（([^（）]+)）|\(([^()]+)\))$/u.exec(text);
  if (match?.[1] === id && descriptions.includes((match[2] ?? match[3]).trim())) return 'pass';
  return 'review';
}

// The task validator supplies the accepted plan. All declared target records must exist.
export function agreesOnFields(expected, artifacts, targets, fields) {
  if (!targets.length || !fields.length) throw new Error('Declare required records and fields');
  const owns = (record, key) => record !== null && typeof record === 'object' && Object.hasOwn(record, key);
  return targets.every(target => owns(artifacts, target) && fields.every(field =>
    owns(expected, field) && owns(artifacts[target], field) &&
    isDeepStrictEqual(expected[field], artifacts[target][field])));
}
