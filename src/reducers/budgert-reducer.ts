import type { DraftExpense, Expense } from "../types";
import {v4 as uuidv4} from 'uuid'

export type BudgetActions =
  | { type: 'ADD_BUDGET'; payload: { budget: number } }
  | { type: 'SHOW_MODAL' }
  | { type: 'HIDE_MODAL' }
  | { type: 'ADD_EXPENSE'; payload: { expense: DraftExpense } }
  | { type: 'REMOVE_EXPENSE'; payload: { expenseId: string } }
  | { type: 'GET_EXPENSE'; payload: { expenseId: string } }
  | { type: 'UPDATE_EXPENSE'; payload: { expense: Expense } }
  | { type: 'RESET_EXPENSE'; }
  | { type: 'FILTER_CATEGORY'; payload: { category: string } }

export type BudgetState = {
  budget: number
  showModal: boolean
  expense:Expense[]
  editId:Expense['id']
  category:string
}

export const initialBudgetState: BudgetState = {
  budget: 0,
  showModal: false,
  expense: [],
  editId: '',
  category: 'all'
}

export function budgetReducer(
  state: BudgetState,
  action: BudgetActions
): BudgetState {
  switch (action.type) {
    case 'ADD_BUDGET':
      return { ...state, budget: action.payload.budget }
    case 'SHOW_MODAL':
      return { ...state, showModal: true }
    case 'HIDE_MODAL':
      return { ...state, showModal: false , editId: '' }
    case 'ADD_EXPENSE': {
      const newExpense: Expense = {
        id: uuidv4(),
        ...action.payload.expense,
      }
      return { ...state, expense: [...state.expense, newExpense],
         showModal: false 
       }
    }
    case 'REMOVE_EXPENSE': {
      return { ...state, expense: state.expense.filter((e) => e.id !== action.payload.expenseId) }
    }
    case 'GET_EXPENSE': {
      return { ...state, editId: action.payload.expenseId, showModal: true }
    }
    case 'UPDATE_EXPENSE': {
  
      return { ...state,
         expense: state.expense.map(e=> e.id === action.payload.expense.id ? 
          action.payload.expense  : e), editId: '', showModal: false }
    }
    case 'RESET_EXPENSE': {
      return { ...state, expense: [] }
    }
      case 'FILTER_CATEGORY': {
      return { ...state, category: action.payload.category }
    }
    default:
      return state
  }
}