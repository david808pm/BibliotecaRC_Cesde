import React, { useState, useMemo } from 'react'
import { cn } from '../lib/utils'
import { Input } from './Input'
import { Search } from 'lucide-react'

const DataTable = React.forwardRef(
  (
    { columns, data, keyExtractor, className, loading, searchable, searchColumn },
    ref
  ) => {
    const [search, setSearch] = useState('')

    const filtered = useMemo(() => {
      if (!searchable || !searchColumn || !search) return data
      return data.filter((row) => {
        const value = row[searchColumn]
        return value ? String(value).toLowerCase().includes(search.toLowerCase()) : false
      })
    }, [data, searchable, searchColumn, search])

    const getColumnHeader = (column) => {
      if (typeof column.header === 'string') {
        return column.header
      }
      if (typeof column.header === 'function') {
        return column.header({ column })
      }
      if (column.accessorKey) return column.accessorKey
      return ''
    }

    const getCellValue = (row, column) => {
      if (column.cell) {
        if (typeof column.cell === 'function') {
          try {
            const cellResult = column.cell({ row: { original: row }, column })
            if (React.isValidElement(cellResult)) {
              return cellResult
            }
            return cellResult
          } catch {
            if (column.accessorKey) {
              return row[column.accessorKey] ?? ''
            }
            return ''
          }
        }
        if (typeof column.cell === 'string') {
          return row[column.cell] ?? ''
        }
        return column.cell
      }

      if (column.accessorKey) {
        return row[column.accessorKey] ?? ''
      }

      return ''
    }

    return (
      <div className="space-y-2">
        {searchable && (
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        )}
        <div
          ref={ref}
          className={cn('w-full overflow-x-auto border border-border rounded-lg', className)}
        >
          {loading ? (
            <div className="p-4 text-center text-muted-foreground">Cargando...</div>
          ) : filtered.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">No hay datos</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  {columns.map((col, i) => (
                    <th
                      key={col.id || i}
                      className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider"
                    >
                      {getColumnHeader(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, rowIndex) => (
                  <tr
                    key={keyExtractor ? keyExtractor(row, rowIndex) : rowIndex}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    {columns.map((col, colIndex) => (
                      <td key={col.id || colIndex} className="px-4 py-3">
                        {getCellValue(row, col)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    )
  }
)

DataTable.displayName = 'DataTable'

export { DataTable }
