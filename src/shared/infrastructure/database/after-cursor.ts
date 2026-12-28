export type Sort = Record<string, 1 | -1>;
export type Condition = Record<string, unknown>;

const isAfter = (field: string, direction: 1 | -1, value: unknown): Condition | null => {
  const ascending = direction === 1;
  if (value === null) return ascending ? { [field]: { $ne: null } } : null;
  return ascending ? { [field]: { $gt: value } } : { $or: [{ [field]: { $lt: value } }, { [field]: null }] };
};

export const afterCursor = (sort: Sort, last: Condition): Condition => {
  const options: Condition[] = [];
  const ties: Condition[] = [];

  for (const [field, direction] of Object.entries(sort)) {
    const value = last[field] ?? null;
    const next = isAfter(field, direction, value);
    if (next) options.push({ $and: [...ties, next] });
    ties.push({ [field]: value });
  }

  return { $or: options };
};
