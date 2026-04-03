import { useMemo } from 'react';
import BudgetForm from './components/budgetForm';
import { useBudget } from './hooks/useBudget';
import BudgetTracker from './components/BudgetTracker';
import ExpenseModal from './components/ExpenseModal';
import ExpenseList from './components/ExpenseList';
import FilterByCategory from './components/FilterByCategory';

function App() {

const{state}=useBudget()
const isvalid= useMemo(() => state.budget <= 0, [state.budget])


  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-slate-200 px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Control personal
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
            Planificador de gastos
          </h1>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-300/50 backdrop-blur sm:p-8">
        {!isvalid ? <BudgetTracker /> : <BudgetForm />}
        </section>
        {!isvalid && (
          <div>
            <FilterByCategory />
         <ExpenseList />
          <ExpenseModal  />
          </div>

        )}

      </div>
    </main>
  )
}

export default App
