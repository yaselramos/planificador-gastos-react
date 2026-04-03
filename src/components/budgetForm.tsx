import { useMemo, useState } from 'react'
import { useBudget } from '../hooks/useBudget'
export default function BudgetForm() {
  const [budget, setBudget] = useState(0)
  const { dispatch } = useBudget()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBudget(Number(e.target.value))
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
   dispatch({ type: 'ADD_BUDGET', payload: { budget } })

  }
  const isValid=useMemo(()=> isNaN(budget) || budget <= 0, [budget])

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="budget" className="block text-sm font-semibold text-slate-700">
          Presupuesto inicial
        </label>
        <input
          type="number" 
          id="budget" 
          name="budget"
          value={budget}
          onChange={handleChange}
          placeholder="Ej: 1200"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg
           text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4
            focus:ring-indigo-200"
        />
      </div>

      <button
        type="submit"
        disabled={isValid}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold uppercase tracking-wide
         text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
      >
        Guardar
      </button>

     
    </form>
  )
}