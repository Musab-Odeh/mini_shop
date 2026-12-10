export type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

export function buildPaginationItems(
  currentPage: number,
  totalPages: number,
  siblingCount = 1
): PaginationItem[] {
  if (totalPages <= 1) return [];

  const items: PaginationItem[] = [1];
  const leftSibling = Math.max(2, currentPage - siblingCount);
  const rightSibling = Math.min(totalPages - 1, currentPage + siblingCount);

  if (leftSibling > 2) {
    items.push("ellipsis-left");
  }

  for (let page = leftSibling; page <= rightSibling; page += 1) {
    items.push(page);
  }

  if (rightSibling < totalPages - 1) {
    items.push("ellipsis-right");
  }

  if (totalPages > 1) {
    items.push(totalPages);
  }

  return items;
}