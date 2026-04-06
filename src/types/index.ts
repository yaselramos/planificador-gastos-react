export type Expense={
    id: string
    amount: number
    description: string
    category: string
    date: Value
}
export type DraftExpense = Omit<Expense, 'id'>;
export type ValuePiece = Date | null;

export type Value = ValuePiece | [ValuePiece, ValuePiece];

export type Categories={
    id: string
     icon: string
    name: string

}