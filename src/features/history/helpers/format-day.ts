export const formatDay = (value: number | string | null, compact = false) => {
  if (!value) {
    return '';
  }

  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString(
    undefined,
    compact
      ? { month: 'numeric', day: 'numeric' }
      : { dateStyle: 'medium' },
  );
};
