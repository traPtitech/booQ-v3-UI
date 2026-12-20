const dueFormat = new Intl.DateTimeFormat('ja-JP', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** 返却期限などを「2026/12/20 18:00」形式で表示する */
export const formatDueAt = (value: string | Date): string =>
  dueFormat.format(typeof value === 'string' ? new Date(value) : value);

/** 期限を過ぎているか */
export const isOverdue = (
  dueAt: string | Date | undefined,
  now: Date = new Date(),
): boolean => {
  if (dueAt === undefined) return false;
  const due = typeof dueAt === 'string' ? new Date(dueAt) : dueAt;
  return due.getTime() < now.getTime();
};
