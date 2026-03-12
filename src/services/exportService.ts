import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import type { Project } from '../types/project'
import type { Product } from '../types/product'

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export async function exportViewportPng(canvas: HTMLCanvasElement | null, filename: string) {
  if (!canvas) {
    throw new Error('Viewport not ready')
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) {
    throw new Error('Failed to export PNG')
  }

  downloadBlob(filename, blob)
}

export async function exportShellPng(target: HTMLElement | null, filename: string) {
  if (!target) {
    throw new Error('App shell not ready')
  }

  const canvas = await html2canvas(target, {
    backgroundColor: '#0f172a',
  })
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) {
    throw new Error('Failed to export layout PNG')
  }

  downloadBlob(filename, blob)
}

function lookupProducts(products: Product[]) {
  return new Map(products.map((product) => [product.id, product]))
}

function isTowerPlacement(projectPlacement: Project['placements'][number]): projectPlacement is Project['placements'][number] & {
  position: Extract<Project['placements'][number]['position'], { type: 'tower' }>
} {
  return projectPlacement.position.type === 'tower'
}

function isStackedPlacement(projectPlacement: Project['placements'][number]): projectPlacement is Project['placements'][number] & {
  position: Extract<Project['placements'][number]['position'], { type: 'stacked' }>
} {
  return projectPlacement.position.type === 'stacked'
}

function drawHeader(pdf: jsPDF, title: string, subtitle?: string, dark = true) {
  if (dark) {
    pdf.setFillColor(15, 23, 42)
    pdf.rect(0, 0, 792, 612, 'F')
    pdf.setTextColor(248, 250, 252)
  } else {
    pdf.setFillColor(248, 250, 252)
    pdf.rect(0, 0, 792, 612, 'F')
    pdf.setTextColor(15, 23, 42)
  }

  pdf.setFontSize(24)
  pdf.text(title, 40, 48)
  if (subtitle) {
    pdf.setFontSize(12)
    pdf.text(subtitle, 40, 68)
  }
}

export async function exportPlanogramPdf(project: Project, canvas: HTMLCanvasElement | null) {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'letter',
  })

  drawHeader(pdf, project.name, `Generated ${new Date().toLocaleString()}`)

  if (canvas) {
    const image = canvas.toDataURL('image/png')
    pdf.addImage(image, 'PNG', 40, 92, 420, 300)
  }

  const products = lookupProducts(project.products)
  let y = 120
  pdf.setFontSize(13)
  pdf.text('Placement Summary', 500, 100)
  pdf.setFontSize(10)
  project.placements.slice(0, 18).forEach((placement) => {
    const product = products.get(placement.productId)
    const surface =
      placement.position.type === 'tower'
        ? `${placement.position.wall} wall ${placement.position.gridCol + 1},${placement.position.gridRow + 1}`
        : `${placement.position.layerId.slice(0, 6)} @ ${placement.position.x}", ${placement.position.z}"`
    pdf.text(`${product?.sku ?? 'SKU'}  ${product?.name ?? 'Unknown'}  ${surface}`, 500, y)
    y += 18
  })

  const walls = ['front', 'back', 'left', 'right'] as const
  walls.forEach((wall) => {
    const wallPlacements = project.placements.filter(isTowerPlacement).filter((placement) => placement.position.wall === wall)
    if (!wallPlacements.length) {
      return
    }

    pdf.addPage()
    drawHeader(pdf, `${wall.toUpperCase()} Wall`, `${wallPlacements.length} placements`)
    let row = 110
    wallPlacements.forEach((placement) => {
      const product = products.get(placement.productId)
      pdf.setFontSize(12)
      pdf.text(
        `${product?.sku ?? 'SKU'}  ${product?.name ?? 'Unknown'}  cell ${placement.position.gridCol + 1}, ${placement.position.gridRow + 1}  span ${placement.position.colSpan}x${placement.position.rowSpan}`,
        40,
        row,
      )
      row += 20
    })
  })

  const stackedLayers = new Set(
    project.placements
      .filter(isStackedPlacement)
      .map((placement) => placement.position.layerId),
  )
  stackedLayers.forEach((layerId) => {
    const layerPlacements = project.placements
      .filter(isStackedPlacement)
      .filter((placement) => placement.position.layerId === layerId)
    pdf.addPage()
    drawHeader(pdf, `Layer ${layerId.slice(0, 8)}`, `${layerPlacements.length} placements`)
    let row = 110
    layerPlacements.forEach((placement) => {
      const product = products.get(placement.productId)
      pdf.setFontSize(12)
      pdf.text(
        `${product?.sku ?? 'SKU'}  ${product?.name ?? 'Unknown'}  x ${placement.position.x}"  z ${placement.position.z}"  footprint ${placement.position.width}" x ${placement.position.depth}"`,
        40,
        row,
      )
      row += 20
    })
  })

  pdf.addPage()
  drawHeader(pdf, 'Bill of Materials', undefined, false)

  y = 90
  project.products.forEach((product) => {
    const used = project.placements.filter((placement) => placement.productId === product.id).length
    if (!used) {
      return
    }

    pdf.text(
      `${product.sku}  ${product.name}  count: ${used}  unit price: ${product.unitPrice ?? 0}`,
      40,
      y,
    )
    y += 18
  })

  pdf.save(`${project.name.replace(/\s+/g, '-').toLowerCase()}.pdf`)
}

export function exportProjectJson(project: Project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' })
  downloadBlob(`${project.name.replace(/\s+/g, '-').toLowerCase()}.pallet.json`, blob)
}
