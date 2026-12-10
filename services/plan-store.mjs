import {randomUUID} from 'node:crypto';

export const writers = {
  planStore(value, previous, newId = randomUUID) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('计划应为对象');
    return {planId:previous?.planId ?? 'plan_'+newId(),status:'in_progress',record:value};
  }
};
