type AmountDisplayProps = {
  amount: number
  label: string
}

export default function AmountDisplay({ amount, label }: AmountDisplayProps) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="text-2xl font-bold text-slate-800">${amount.toFixed(2)}</p>
    </div>
  )
}
