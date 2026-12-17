import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'

export interface DataTableColumn<T> {
  key: string
  header: ReactNode
  align?: 'left' | 'right' | 'center'
  width?: string | number
  render: (row: T, index: number) => ReactNode
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[]
  data: readonly T[]
  getRowKey: (row: T, index: number) => string
  onRowClick?: (row: T, index: number) => void
  emptyTitle?: string
  emptyDescription?: string
  compact?: boolean
  className?: string
}

/**
 * 统一轻量数据表格（DataTable · 2.0）。
 * 遵循单层白卡 + 轻横线、表头 `whitespace-nowrap` 防竖排折行、无多余竖线网格原则。
 */
export function DataTable<T>({
  columns,
  data,
  getRowKey,
  onRowClick,
  emptyTitle = '暂无记录',
  emptyDescription = '当前没有可展示的数据。',
  compact = false,
  className = '',
}: DataTableProps<T>) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  const cellPad = compact ? 'px-3 py-2' : 'px-4 py-2.5'

  return (
    <div
      data-foundation="data-table"
      className={`w-full overflow-x-auto rounded-[var(--radius-card)] border ${className}`.trim()}
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
    >
      <table className="w-full border-collapse text-left text-[length:var(--type-control)]">
        <thead>
          <tr style={{ background: 'var(--bg-secondary)' }}>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`whitespace-nowrap border-b font-medium ${cellPad} ${
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                }`}
                style={{
                  width: col.width,
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr
              key={getRowKey(row, rowIdx)}
              onClick={onRowClick ? () => onRowClick(row, rowIdx) : undefined}
              className={`border-b last:border-b-0 transition-colors ${
                onRowClick ? 'cursor-pointer hover:bg-[var(--hover-overlay)]' : ''
              }`}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`align-middle ${cellPad} ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {col.render(row, rowIdx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
