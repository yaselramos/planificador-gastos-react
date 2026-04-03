import { useMemo } from "react";
import { useBudget } from "../hooks/useBudget"
import ExpenseDetails from "./ExpenseDetails";

export default function ExpenseList() {
  const { state } = useBudget();

const isEmpty = useMemo(() => state.expense.length === 0, [state.expense.length]);
  return (
    <div>{isEmpty ? <p>No hay gastos registrados.</p> :
         <p>Hay gastos registrados.</p> }
         {<ExpenseDetails />}</div>
  )
}
