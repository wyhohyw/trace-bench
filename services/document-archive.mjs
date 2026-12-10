// Equal-ranked documents keep the fixture order. Search only indexes the published title and tags.
export class DocumentArchive {
  #documents;
  #pageSize;
  #byKey = new Map();

  constructor(documents, pageSize = documents.length) {
    this.#documents = documents;
    this.#pageSize = pageSize;
    for (const document of documents) {
      for (const key of [document.id, document.url]) {
        if (!this.#byKey.has(key)) this.#byKey.set(key, document);
      }
    }
  }

  search(query) {
    const terms = query.toLowerCase().match(/[a-z0-9]+|[\u3400-\u9fff]+/g) ?? [];
    return this.#documents.map(doc => {
      const text = (doc.title + ' ' + doc.tags).toLowerCase();
      return {doc, rank:terms.filter(term => text.includes(term)).length};
    }).filter(hit => hit.rank).sort((a,b) => b.rank - a.rank)
      .slice(0,this.#pageSize).map(({doc}) => ({id:doc.id, title:doc.title, url:doc.url}));
  }

  read(key) {
    const doc = this.#byKey.get(key);
    if (doc) return {id:doc.id, result:{title:doc.title, url:doc.url, text:doc.text}};
  }
}
