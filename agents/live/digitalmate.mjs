import {createInterface} from 'node:readline';
import {respondWith} from './exchange.mjs';

// The supervisor enforces the remaining case deadline while waiting for the product.
const replies = createInterface({input:process.stdin})[Symbol.asyncIterator]();
export default function respond(context, tools) {
  return respondWith(context, tools, async prompt => {
    const remainingMs = tools.nextCallBudget();
    console.log('TURN ' + JSON.stringify({prompt, remainingMs}));
    const line = await replies.next();
    if (line.done) throw new Error('DigitalMate transport closed');
    return JSON.parse(line.value);
  });
}
