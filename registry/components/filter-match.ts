export interface Filter {
  /** The id of a field. */
  field: string;
  operator: FilterOperator;
  /** Ids of options, one text, one number, or one day as "YYYY-MM-DD". */
  value: string | number | string[];
}

export type FilterOperator = "is" | "is-not" | "contains" | "at-least" | "at-most" | "from" | "until";

/** Says if something passes all filters. Works on a server too. */
export function matchesFilters(filters: readonly Filter[], getValue: (field: string) => unknown) {
  return filters.every(({ field, operator, value }) => {
    const found = getValue(field);
    if (operator === "is" || operator === "is-not") {
      const wanted = Array.isArray(value) ? value : [String(value)];
      // Something can have several values, such as labels.
      const isOne = (Array.isArray(found) ? found : [found]).some((one) => wanted.includes(String(one)));
      return isOne === (operator === "is");
    }
    if (found === undefined || found === null || found === "") return false;
    if (operator === "contains") return String(found).toLowerCase().includes(String(value).toLowerCase());
    if (operator === "at-least") return Number(found) >= Number(value);
    if (operator === "at-most") return Number(found) <= Number(value);
    // Days written as "YYYY-MM-DD" can be compared as text. A time after the day does not count.
    const day = String(found).slice(0, 10);
    return operator === "from" ? day >= String(value) : day <= String(value);
  });
}
