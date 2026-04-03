import { useEffect, useMemo, useRef } from 'react'
import * as d3 from 'd3'
import AmountDisplay from './AmountDisplay'
import { useBudget } from '../hooks/useBudget'

type BudgetTrackerProps = {
  size?: number
}

type ArcDatum = {
  startAngle: number
  endAngle: number
}

type ArcPathElement = SVGPathElement & {
  _current?: ArcDatum
}

const START_ANGLE = -Math.PI / 2

export default function BudgetTracker({ size = 220 }: BudgetTrackerProps) {
  const { state,dispatch } = useBudget()
  const svgRef = useRef<SVGSVGElement | null>(null)
  const previousProgressRef = useRef(0)

  const normalized = useMemo(() => {
    const budgetTotal = Math.max(state.budget, 0)
    const spentAmount = Math.max(
      0,
      state.expense.reduce((total, expense) => total + expense.amount, 0),
    )
    const safeMax = Math.max(budgetTotal, 1)
    const progress = budgetTotal === 0 ? 0 : Math.min(spentAmount / safeMax, 1)
    const availableAmount = Math.max(budgetTotal - spentAmount, 0)

    return {
      budgetTotal,
      spentAmount,
      availableAmount,
      progress,
      isOverBudget: spentAmount > budgetTotal,
    }
  }, [state.budget, state.expense])

  useEffect(() => {
    if (!svgRef.current) return

    const radius = size / 2
    const outerRadius = radius - 10
    const innerRadius = radius - 30
    const targetEndAngle = START_ANGLE + Math.PI * 2 * normalized.progress
    const previousEndAngle = START_ANGLE + Math.PI * 2 * previousProgressRef.current

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').interrupt()
    svg.selectAll('*').remove()

    svg.attr('viewBox', `0 0 ${size} ${size}`)

    const container = svg
      .append('g')
      .attr('transform', `translate(${radius}, ${radius})`)

    const arc = d3
      .arc<ArcDatum>()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .cornerRadius(10)
    const renderArc = (d: ArcDatum) => arc(d) ?? ''

    container
      .append('path')
      .datum({ startAngle: START_ANGLE, endAngle: START_ANGLE + Math.PI * 2 })
      .attr('fill', '#e2e8f0')
      .attr('d', (d) => renderArc(d as ArcDatum))

    const valueArc = container
      .append('path')
      .datum({ startAngle: START_ANGLE, endAngle: previousEndAngle })
      .attr('fill', normalized.isOverBudget ? '#ef4444' : '#4f46e5')
      .attr('d', (d) => renderArc(d as ArcDatum))
      .each(function (d) {
        ;(this as ArcPathElement)._current = d as ArcDatum
      })

    const arcTween = (nextEndAngle: number) => {
      return function (this: ArcPathElement, d: ArcDatum) {
        const current = this._current ?? { ...d, endAngle: d.startAngle }
        const target = { ...d, endAngle: nextEndAngle }
        const interpolate = d3.interpolate(current, target)

        return (t: number) => {
          const next = interpolate(t)
          this._current = next
          return renderArc(next)
        }
      }
    }

    valueArc
      .transition()
      .duration(900)
      .ease(d3.easeCubicOut)
      .attrTween('d', arcTween(targetEndAngle) as any)

    const percentage = Math.round(normalized.progress * 100)
    container
      .append('text')
      .attr('x', 0)
      .attr('y', 0)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '36')
      .attr('font-weight', 'bold')
      .attr('fill', '#1e293b')
      .text(`${percentage}%`)

    container
      .append('text')
      .attr('x', 0)
      .attr('y', 24)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '12')
      .attr('fill', '#64748b')
      .text(`$${normalized.spentAmount} / $${normalized.budgetTotal}`)

    previousProgressRef.current = normalized.progress

    return () => {
      svg.selectAll('*').interrupt()
    }
  }, [normalized.progress, normalized.spentAmount, normalized.budgetTotal, normalized.isOverBudget, size])

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 md:grid-cols-2 md:items-center">
      <div className="flex justify-center">
        <svg ref={svgRef} width={size} height={size} role="img" aria-label="Progreso del presupuesto" />
      </div>

      <div className="space-y-4">
        <button
          onClick={() => dispatch({ type: 'RESET_EXPENSE' })}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Reiniciar Gastos
        </button>

        <AmountDisplay
          label="Presupuesto"
          amount={normalized.budgetTotal}
        />
        <AmountDisplay
          label="Disponible"
          amount={normalized.availableAmount}
        />
        <AmountDisplay
          label="Gastado"
          amount={normalized.spentAmount}
        />
      </div>
    </div>
  )
}
