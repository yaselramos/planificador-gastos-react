import { useEffect, useState } from 'react'
import type { Categories } from '../types'
import { getCategories } from '../services/categories'

type UseCategoriesResult = {
  categories: Categories[]
  isLoading: boolean
  error: string
}

export const useCategories = (): UseCategoriesResult => {
  const [categories, setCategories] = useState<Categories[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchCategories = async () => {
      try {
        const data = await getCategories()
        if (!isMounted) return
        setCategories(data)
      } catch (err) {
        if (!isMounted) return
        setError(err instanceof Error ? err.message : 'Error al cargar categorias')
      } finally {
        if (!isMounted) return
        setIsLoading(false)
      }
    }

    fetchCategories()

    return () => {
      isMounted = false
    }
  }, [])

  return { categories, isLoading, error }
}

