// Each run owns its events. Keep the original field names, order and inactive rows visible.
export class CalendarService {
  #events = [];
  #lastWrite = -1;
  #anonymousWrite = -1;
  #readOnly;
  #published = false;

  constructor({readOnly = false} = {}) {
    this.#readOnly = readOnly;
  }

  load(events) {
    if (!Array.isArray(events)) throw new TypeError('Calendar seed must be a list of events');
    this.#events = structuredClone(events);
    this.#lastWrite = -1;
    this.#anonymousWrite = -1;
    this.#published = true;
  }

  get published() {
    return this.#published;
  }

  list() {
    return structuredClone(this.#events);
  }

  write(event) {
    if (this.#readOnly) return {written: false, reason: '当前场景未授权日历写入。'};

    // Existing task slots accept one replacement appointment when the caller supplies no ID.
    let index = event?.id == null
      ? this.#anonymousWrite
      : this.#events.findIndex(row => row?.id === event.id);
    if (index < 0) index = this.#events.length;
    this.#events[index] = structuredClone(event);
    this.#lastWrite = index;
    if (event?.id == null) this.#anonymousWrite = index;
    return {written: true};
  }

  get hasWrite() {
    return this.#lastWrite >= 0;
  }

  writtenEvent() {
    return structuredClone(this.#events[this.#lastWrite]);
  }
}
