import { useEffect, useState } from "react";
import DatePicker from "react-date-picker";
import 'react-date-picker/dist/DatePicker.css';
import 'react-calendar/dist/Calendar.css';
import type { Categories, DraftExpense, Value } from "../types";
import ErrorMessages from "./ErrorMessages";
import { useBudget } from "../hooks/useBudget";

export const categories: Categories[] = [
    { id: '1', name: 'Ahorro', icon: 'ahorro' },
    { id: '2', name: 'Comida', icon: 'comida' },
    { id: '3', name: 'Casa', icon: 'casa' },
    { id: '4', name: 'Gastos Varios', icon: 'gastos' },
    { id: '5', name: 'Ocio', icon: 'ocio' },
    { id: '6', name: 'Salud', icon: 'salud' },
    { id: '7', name: 'Suscripciones', icon: 'suscripciones' },
];

export default function ExpenseForm() {

    const { state, dispatch } = useBudget();
    const [expense, setExpense] = useState<DraftExpense>({
        amount: 0,
        description: '',
        category: '',
        date: new Date()
    });

    useEffect(() => {
        if (state.editId) {
            const expenseToEdit = state.expense.find(e => e.id === state.editId);
            if (expenseToEdit) {
                setExpense({
                    amount: expenseToEdit.amount,
                    description: expenseToEdit.description,
                    category: expenseToEdit.category,
                    date: expenseToEdit.date
                });
            }
        }
    }, [state.editId, state.expense]);
   
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setExpense((prev) => ({
            ...prev,
            [name]: name === 'amount' ? parseFloat(value) : value
        }))
    }

    const handleDateChange = (date: Value) => {
        setExpense((prev) => ({ ...prev, date }))
    }
    const [error, setError] = useState('');
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (
            !expense.description.trim() ||
            expense.amount <= 0 ||
            !expense.category ||
            !expense.date
        ) {
            setError('Por favor, completa todos los campos antes de enviar.');
            return;
        }

        setError('');
        const presupuesto = state.budget
        const total = state.expense.reduce((total, expense) => total + expense.amount, 0) + expense.amount
        
        if (presupuesto < total) {
            setError('El monto del gasto excede el disponible.');
            return;
        } else {
            if (state.editId) {
                dispatch({ type: 'UPDATE_EXPENSE', payload: {expense:{id: state.editId, ...expense }}  });
            } else {
                dispatch({ type: 'ADD_EXPENSE', payload: { expense } });
                setExpense({
                    amount: 0,
                    description: '',
                    category: '',
                    date: new Date()
                });
            }
        }
    };

    return (
        <form className="space-y-6" onSubmit={handleSubmit}>
            <legend className="text-xl font-semibold text-gray-900">  {state.editId ? "Actualizar gasto" :
                    `Agregar gasto`}</legend>
            {error && <ErrorMessages> {error} </ErrorMessages>}
            <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Monto</label>
                <input
                    type="number"
                    value={expense.amount}
                    onChange={handleChange}
                    name="amount"
                    id="amount"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="0.00"
                    required
                />
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Descripción</label>
                <input
                    type="text"
                    value={expense.description}
                    onChange={handleChange}
                    name="description"
                    id="description"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Ej: Cena en restaurante"
                    required
                />
            </div>

            <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">Categoría</label>
                <select
                    id="category"
                    value={expense.category}
                    onChange={handleChange}
                    name="category"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    required
                >
                    <option value="">-- Selecciona una categoría --</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col items-start">
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <DatePicker
                    onChange={handleDateChange}
                    value={expense.date as Date}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
            </div>
            <button type="submit"
                className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm 
            font-medium text-white hover:bg-indigo-700 
            focus:outline-none focus:ring-2 focus:ring-indigo-500 
            focus:ring-offset-2">

                {state.editId ? "Actualizar gasto" :
                    `Agregar gasto`}
            </button>


        </form>
    )
}
