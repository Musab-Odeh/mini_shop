import type { Category, Product, ProductsResponse } from "../types/shop";

const BASE_URL = "https://dummyjson.com";

export interface PaginationParams {
  limit?: number;
  skip?: number;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request Failed with status: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getProducts({
  limit = 24,
  skip = 0,
}: PaginationParams = {}): Promise<ProductsResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });
  const response = await fetch(`${BASE_URL}/products?${params.toString()}`);
  return handleResponse<ProductsResponse>(response);
}

export async function getProductById(id: string | number): Promise<Product> {
  const response = await fetch(`${BASE_URL}/products/${id}`);
  return handleResponse<Product>(response);
}

export async function searchProducts(
  query: string,
  { limit = 24, skip = 0 }: PaginationParams = {}
): Promise<ProductsResponse> {
  const encodedQuery = encodeURIComponent(query.trim());
  const params = new URLSearchParams({
    q: encodedQuery,
    limit: String(limit),
    skip: String(skip),
  });
  const response = await fetch(`${BASE_URL}/products/search?${params.toString()}`);
  return handleResponse<ProductsResponse>(response);
}

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${BASE_URL}/products/categories`);
  return handleResponse<Category[]>(response);
}

export async function getProductsByCategory(
  categorySlug: string,
  { limit = 24, skip = 0 }: PaginationParams = {}
): Promise<ProductsResponse> {
  const encodedCategory = encodeURIComponent(categorySlug);
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });
  const response = await fetch(
    `${BASE_URL}/products/category/${encodedCategory}?${params.toString()}`
  );
  return handleResponse<ProductsResponse>(response);
}

export async function getAllMatchingSearchProducts(
  query: string
): Promise<ProductsResponse> {
  const encodedQuery = encodeURIComponent(query.trim());
  const response = await fetch(
    `${BASE_URL}/products/search?q=${encodedQuery}&limit=0`
  );
  return handleResponse<ProductsResponse>(response);
}