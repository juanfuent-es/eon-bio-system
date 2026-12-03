export type PaginationItem = number | 'gap'

/**
 * Páginas visibles del paginador: primera, última y la actual con sus vecinas.
 * Un hueco que ocultaría una sola página muestra esa página en lugar de «…».
 * Ej. página 1 de 8 → 1 2 3 … 8; página 5 de 8 → 1 … 4 5 6 7 8.
 */
export function paginationItems(page: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)

  const start = Math.max(2, Math.min(page - 1, totalPages - 2))
  const end = Math.min(totalPages - 1, Math.max(page + 1, 3))
  const items: PaginationItem[] = [1]

  if (start === 3) items.push(2)
  else if (start > 3) items.push('gap')

  for (let n = start; n <= end; n++) items.push(n)

  if (end === totalPages - 2) items.push(totalPages - 1)
  else if (end < totalPages - 2) items.push('gap')

  items.push(totalPages)
  return items
}
