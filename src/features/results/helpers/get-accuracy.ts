export const getAccuracy = (total: number, count: number): number => {
  if (count <= 0) {
    return 0;
  }
  return Math.round((total / count / 4) * 100);
};
