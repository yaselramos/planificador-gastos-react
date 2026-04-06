import type { Expense, Value } from '../types'
import { API_BASE_URL } from '../config/api'

type SerializableValue = string | null | [string | null, string | null]

type ExpensePayload = Omit<Expense, 'date'> & {
  date: SerializableValue
}

const serializeDate = (date: Value): SerializableValue => {
  if (date instanceof Date) return date.toISOString()

  if (Array.isArray(date)) {
    const start = date[0] instanceof Date ? date[0].toISOString() : null
    const end = date[1] instanceof Date ? date[1].toISOString() : null
    return [start, end]
  }

  return null
}

const toPayload = (expense: Expense): ExpensePayload => ({
  ...expense,
  date: serializeDate(expense.date),
})

type BudgetResponse = {
  id: number
}

const saveBudget = async (budget: number): Promise<number> => {
  const response = await fetch(`${API_BASE_URL}/budget`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount: budget }),
  })

  if (!response.ok) {
    const rawError = await response.text()
    throw new Error(rawError || 'No se pudo guardar el presupuesto')
  }

  const savedBudget: unknown = await response.json()
  const budgetId = (savedBudget as Partial<BudgetResponse>)?.id

  if (typeof budgetId !== 'number') {
    throw new Error('El backend no devolvio un budgetId valido')
  }

  return budgetId
}

const postExpenses = async (budgetId: number, expenses: Expense[]): Promise<{ savedCount: number }> => {
  const payload = {
    expenses: expenses.map(toPayload),
  }

  const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}/expenses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const rawError = await response.text()
    throw new Error(rawError || 'No se pudieron guardar los gastos')
  }

  return { savedCount: expenses.length }
}

export const saveBudgetAndExpenses = async (
  budget: number,
  expenses: Expense[],
): Promise<{ savedCount: number }> => {
  const budgetId = await saveBudget(budget)
  return postExpenses(budgetId, expenses)
}

