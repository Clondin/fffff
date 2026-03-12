import { nanoid } from 'nanoid'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import type { Product } from '../types/product'

function normalizeHoliday(value: string | undefined): Product['holiday'] {
  const holiday = value?.toLowerCase().trim()
  switch (holiday) {
    case 'christmas':
    case 'halloween':
    case 'easter':
    case 'valentines':
    case 'summer':
      return holiday
    default:
      return 'general'
  }
}

function mapRecord(row: Record<string, unknown>) {
  const width = Number(row.width ?? row.Width)
  const height = Number(row.height ?? row.Height)
  const depth = Number(row.depth ?? row.Depth)

  if (!row.sku || !row.name || !width || !height || !depth) {
    return undefined
  }

  const product: Product = {
    id: nanoid(),
    sku: String(row.sku),
    name: String(row.name),
    category: String(row.category ?? 'Imported'),
    holiday: normalizeHoliday(String(row.holiday ?? 'general')),
    dimensions: {
      width,
      height,
      depth,
    },
    weight: row.weight ? Number(row.weight) : undefined,
    color: row.color ? String(row.color) : '#94a3b8',
    unitsPerCase: row.unitsPerCase ? Number(row.unitsPerCase) : undefined,
    unitPrice: row.unitPrice ? Number(row.unitPrice) : undefined,
  }

  return product
}

export async function importProductsFromFile(file: File) {
  if (file.name.endsWith('.csv')) {
    const text = await file.text()
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    })

    return parsed.data.map(mapRecord).filter(Boolean) as Product[]
  }

  const data = await file.arrayBuffer()
  const workbook = XLSX.read(data)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)

  return rows.map(mapRecord).filter(Boolean) as Product[]
}
