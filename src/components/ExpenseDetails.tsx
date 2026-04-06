import type { Value } from "../types"
import { useBudget } from "../hooks/useBudget"
import { useCategories } from "../hooks/useCategories"
import { saveBudgetAndExpenses } from "../services/expenses"
import {
  LeadingActions,
  SwipeableList,
  SwipeableListItem,
  SwipeAction,
  TrailingActions,
} from 'react-swipeable-list';
import 'react-swipeable-list/dist/styles.css';

const UNKNOWN_CATEGORY = { name: 'Desconocida', icon: '❓' }


export default function ExpenseDetails() {

  const { state, dispatch } = useBudget()
  const { categories } = useCategories()

  const categoryMeta = categories.reduce<Record<string, { name: string; icon: string }>>((acc, category) => {
    acc[category.id] = { name: category.name, icon: category.icon }
    return acc
  }, {})


  const visibleExpenses = state.category === 'all'
    ? state.expense
    : state.expense.filter((expense) => expense.category === state.category)

const handleSaveExpenses = async () => {
  if (visibleExpenses.length === 0 || state.isSaving) return

  if (state.budget <= 0) {
    dispatch({ type: 'SAVE_EXPENSES_ERROR', payload: { error: 'Primero debes guardar un presupuesto mayor a 0.' } })
    return
  }

  dispatch({ type: 'SAVE_EXPENSES_REQUEST' })

  try {
    const result = await saveBudgetAndExpenses(state.budget, visibleExpenses)
    dispatch({ type: 'SAVE_EXPENSES_SUCCESS', payload: { savedCount: result.savedCount } })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudieron guardar los gastos'
    dispatch({ type: 'SAVE_EXPENSES_ERROR', payload: { error: message } })
  }
}

const leadingActions = (expenseId: string) => (
  <LeadingActions>
    <SwipeAction onClick={() => dispatch({ type: 'GET_EXPENSE', payload: { expenseId } })}>
      Update
    </SwipeAction>
  </LeadingActions>
);

const trailingActions = (expenseId: string) => (
  <TrailingActions>
    <SwipeAction
      destructive={true}
      onClick={() => dispatch({ type: 'REMOVE_EXPENSE', payload: { expenseId } })}
    >
      Delete
    </SwipeAction>
  </TrailingActions>
);
const formatMoney = (amount: number) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(amount)

const formatExpenseDate = (date: Value) => {
  if (date instanceof Date) return date.toLocaleDateString('es-ES')
  if (Array.isArray(date) && date[0] instanceof Date) return date[0].toLocaleDateString('es-ES')
  return 'Sin fecha'
}
return (
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Detalle de gastos</h2>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
          {visibleExpenses.length} registros
        </span>
      </header>

      {visibleExpenses.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          Aun no hay gastos cargados.
        </p>
      ) : (

        <><SwipeableList>
          {visibleExpenses.map((expense) => {
            const category = categoryMeta[expense.category] ?? UNKNOWN_CATEGORY;

            return (
              <SwipeableListItem
                key={expense.id}
                maxSwipe={10}
                leadingActions={leadingActions(expense.id)}
                trailingActions={trailingActions(expense.id)}
              >
                <article
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-sm">
                        {category.icon}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">{expense.description || 'Sin descripcion'}</p>
                        <p className="text-xs text-slate-500">ID: {expense.id}</p>
                      </div>
                    </div>
                    <p className="text-base font-bold text-indigo-700">{formatMoney(expense.amount)}</p>
                  </div>

                  <div className="grid gap-2 text-sm text-slate-700 md:grid-cols-2">
                    <p>
                      <span className="font-medium text-slate-900">Categoria:</span> {category.name}
                    </p>
                    <p>
                      <span className="font-medium text-slate-900">Fecha:</span> {formatExpenseDate(expense.date)}
                    </p>
                  </div>
                </article>
              </SwipeableListItem>
            );
          })}

        </SwipeableList><div>
{state.saveError && <p className="mt-4 text-sm text-red-600">{state.saveError}</p>}
{state.lastSavedCount > 0 && !state.saveError && (
  <p className="mt-4 text-sm text-emerald-700">Se guardaron {state.lastSavedCount} gastos.</p>
)}
<button
  onClick={handleSaveExpenses}
  disabled={state.isSaving || visibleExpenses.length === 0 || state.budget <= 0}
  className="mt-4 w-full rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
>
  {state.isSaving ? 'Guardando...' : 'Guardar gastos'}
</button>
</div></>
          
      )}
    </section>
  )
}
