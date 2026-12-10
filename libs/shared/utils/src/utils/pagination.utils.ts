/**
 * Pagination utility functions
 */

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Apply pagination to an array
 */
export function paginate<T>(
  data: T[],
  options: PaginationOptions
): PaginatedResult<T> {
  const { page, limit, sortBy, sortOrder } = options;

  let result = [...data];

  // Sort if needed
  if (sortBy) {
    result.sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortBy];
      const bVal = (b as Record<string, unknown>)[sortBy];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      const comparison = aVal < bVal ? -1 : 1;
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }

  // Paginate
  const total = result.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const offset = (page - 1) * limit;
  const paginatedData = result.slice(offset, offset + limit);

  return {
    data: paginatedData,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

/**
 * Build MongoDB-style pagination query
 */
export function buildPaginationQuery(options: PaginationOptions) {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  return {
    skip,
    take: limit,
    page,
  };
}

/**
 * Build a sort query from options
 */
export function buildSortQuery(sortBy?: string, sortOrder: 'asc' | 'desc' = 'asc') {
  if (!sortBy) return undefined;
  return { [sortBy]: sortOrder };
}
