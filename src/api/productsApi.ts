import type { Category, Product, ProductsResponse } from "../types/shop"

const BASE_URL = "https://dummyjson.com";

async function handleResponse<T>(response:Response): Promise<T> {
    if (!response.ok) {
        throw new Error(`Request Failed with status: ${response.status}`);
    }
    return response.json() as Promise<T>
}

export async function getProducts(limit = 24): Promise<ProductsResponse> {
    const response = await fetch(`${BASE_URL}/products?limit=${limit}`);
    return handleResponse<ProductsResponse>(response);
}

export async function getProductById(id: string | number): Promise<Product> {
  const response = await fetch(`${BASE_URL}/products/${id}`);
  return handleResponse<Product>(response);
}

export async function searchProducts(query: string): Promise<ProductsResponse> {
  const encodedQuery = encodeURIComponent(query.trim());
  const response = await fetch(`${BASE_URL}/products/search?q=${encodedQuery}`);
  return handleResponse<ProductsResponse>(response);
}

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${BASE_URL}/products/categories`);
  return handleResponse<Category[]>(response);
}

export async function getProductsByCategory(categorySlug: string): Promise<ProductsResponse> {
  const encodedCategory = encodeURIComponent(categorySlug);
  const response = await fetch(`${BASE_URL}/products/category/${encodedCategory}`);
  return handleResponse<ProductsResponse>(response);
}