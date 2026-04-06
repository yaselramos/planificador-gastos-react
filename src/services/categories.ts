import type { Categories } from '../types'
import { API_BASE_URL } from '../config/api'

const UNKNOWN_ICON = '❓'

const normalizeCategory = (value: unknown): Categories | null => {
  if (!value || typeof value !== 'object') return null

  const candidate = value as Record<string, unknown>
  const rawId = candidate.id
    const rawIcon = candidate.icon ?? candidate.icono
  const rawName = candidate.name ?? candidate.nombre


  if ((typeof rawId !== 'string' && typeof rawId !== 'number') || typeof rawName !== 'string') {
    return null
  }

  return {
    id: String(rawId),
    name: rawName,
    icon: typeof rawIcon === 'string' && rawIcon.trim() ? rawIcon : UNKNOWN_ICON,
  }
}

const extractCategoryList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload

  if (payload && typeof payload === 'object') {
    const response = payload as { data?: unknown; categories?: unknown; results?: unknown }
    if (Array.isArray(response.data)) return response.data
    if (Array.isArray(response.categories)) return response.categories
    if (Array.isArray(response.results)) return response.results
  }

  return []
}

export const getCategories = async (): Promise<Categories[]> => {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('No se pudo cargar las categorias')
  }

  const payload: unknown = await response.json()
  return extractCategoryList(payload)
    .map(normalizeCategory)
    .filter((category): category is Categories => category !== null)
}

