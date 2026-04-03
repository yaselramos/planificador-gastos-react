import { useEffect, useReducer, createContext } from "react"
import { type BudgetState, initialBudgetState, budgetReducer, type BudgetActions } from "../reducers/budgert-reducer"

const STORAGE_KEY = 'control-gastos:budget-state'

type PersistedBudgetState = Pick<BudgetState, 'budget' | 'expense'>

const loadBudgetState = (): BudgetState => {
  if (typeof window === 'undefined') return initialBudgetState

  try {
    const rawState = localStorage.getItem(STORAGE_KEY)
    if (!rawState) return initialBudgetState

    const parsed = JSON.parse(rawState) as Partial<PersistedBudgetState>
    if (typeof parsed.budget !== 'number' || !Array.isArray(parsed.expense)) {
      return initialBudgetState
    }

    return {
      ...initialBudgetState,
      budget: parsed.budget,
      expense: parsed.expense,
    }
  } catch {
    return initialBudgetState
  }
}

type BudgetContextType = {
    state: BudgetState,
    dispatch: React.Dispatch<BudgetActions>
}


export const BudgetContext = createContext<BudgetContextType>(null!)



export const BudgetProvider = ({children}: {children: React.ReactNode}) => {
  const [state, dispatch] = useReducer(budgetReducer, initialBudgetState, loadBudgetState)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const stateToPersist: PersistedBudgetState = {
      budget: state.budget,
      expense: state.expense,
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToPersist))
  }, [state.budget, state.expense])

  return (
    <div>
      <BudgetContext.Provider value={{state, dispatch}}>
        {children}
      </BudgetContext.Provider>
    </div>
  )
}