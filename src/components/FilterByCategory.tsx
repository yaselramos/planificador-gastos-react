import type { ChangeEvent } from "react";
import { useBudget } from "../hooks/useBudget";
import { useCategories } from "../hooks/useCategories";


export default function FilterByCategory() {
  const { state, dispatch } = useBudget()
  const { categories, isLoading, error } = useCategories()
  function handleChange(event: ChangeEvent<HTMLSelectElement, HTMLSelectElement>): void {
    dispatch({type: 'FILTER_CATEGORY', payload: {category: event.target.value}})
  }

  return (
    <div className='mt-6 rounded-2xl bg-white p-5
     shadow-sm ring-1 ring-slate-200'>
     
      <form className='space-y-4'>
       <div className='flex items-center gap-2'>
      <label htmlFor='category' className='text-sm font-medium text-gray-700'>Category</label>
      {error && <p className='text-xs text-red-600'>{error}</p>}
      <select id='category' name='category'
      className='block w-full rounded-md border-gray-300 
      shadow-sm focus:border-indigo-500
       focus:ring-indigo-500 sm:text-sm'
       value={state.category}
       disabled={isLoading}
       onChange={handleChange}
      >
        <option 
       
        value='all'>{isLoading ? 'Cargando categorias...' : 'All'}</option>
       {
          categories.map((category) => (
            <option 
            value={category.id}
            key={category.id} >{category.name}</option>
          ))
       }
      </select>

       </div>
      </form>

     </div>

  )
}
