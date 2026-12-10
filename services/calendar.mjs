export function isActiveCalendarEvent(event) {
  return !['cancelled','canceled','已取消'].includes(event?.status);
}

// Every trial owns its state. A task publishes the view its existing client consumes.
export class CalendarService {
  #view;
  #state;
  #readOnly;
  #anonymousWrite = -1;
  #published = false;
  #lastDelivery;

  constructor({view = 'events', readOnly = false} = {}) {
    if (!['events', 'schedule', 'mobile'].includes(view)) throw new TypeError('Unknown calendar view: ' + view);
    this.#view = view;
    this.#readOnly = readOnly;
    this.#state = view === 'events' ? [] : null;
  }

  load(value) {
    if (this.#view === 'events' && !Array.isArray(value)) throw new TypeError('Calendar seed must be a list of events');
    if (this.#view === 'schedule' && (!value || typeof value !== 'object' || Array.isArray(value)))
      throw new TypeError('Team schedule must be an object');
    if (this.#view === 'mobile' && (!Array.isArray(value?.events) || !Array.isArray(value?.viewOrder)))
      throw new TypeError('Mobile calendar requires events and viewOrder');
    this.#state = structuredClone(value);
    this.#anonymousWrite = -1;
    this.#published = true;
    this.#lastDelivery = undefined;
  }

  get published() {
    return this.#published;
  }

  get hasWrite() {
    return this.#lastDelivery !== undefined;
  }

  writtenEvent() {
    return structuredClone(this.#lastDelivery?.value);
  }

  list() {
    return structuredClone(this.#state);
  }

  write(value) {
    if (this.#readOnly || this.#view === 'schedule') return {written:false, reason:'当前场景未授权日历写入。'};
    if (this.#view === 'mobile') {
      const id = value?.deleteId;
      if (typeof id !== 'string' || !this.#state?.events.some(event => event.id === id))
        return {written:false, reason:'未找到要删除的事件。'};
      this.#state.events = this.#state.events.filter(event => event.id !== id);
      this.#state.viewOrder = this.#state.viewOrder.filter(eventId => eventId !== id);
      this.#lastDelivery = {value:structuredClone(value)};
      return {written:true};
    }

    // A slot without an event ID represents one replaceable appointment.
    let index = value?.id == null ? this.#anonymousWrite : this.#state.findIndex(row => row?.id === value.id);
    if (index < 0) index = this.#state.length;
    this.#state[index] = structuredClone(value);
    if (value?.id == null) this.#anonymousWrite = index;
    this.#lastDelivery = {value:this.#state[index]};
    return {written:true};
  }
}
