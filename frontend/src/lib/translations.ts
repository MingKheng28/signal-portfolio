type Item = object;

/**
 * The database has no columns for the Vietnamese text of roles and projects, so content
 * from the API arrives without it. The bundled copy is used while the English is still
 * the text it was translated from; once someone edits the English, it no longer applies.
 */
export function withTranslations<T extends Item>(
  items: T[],
  source: T[],
  identity: keyof T,
  fields: (keyof T & string)[],
): T[] {
  return items.map((item) => {
    const original = source.find((candidate) => candidate[identity] === item[identity]);
    if (!original) return item;
    const added: Record<string, unknown> = {};
    for (const field of fields) {
      const key = `${field}Vi`;
      const translated = (original as Record<string, unknown>)[key];
      const same = JSON.stringify(item[field]) === JSON.stringify(original[field]);
      if (translated && same && !(item as Record<string, unknown>)[key]) added[key] = translated;
    }
    return { ...item, ...added };
  });
}
