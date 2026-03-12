import type { Project } from '../types/project'
import type { Product } from '../types/product'

export function validateProduct(product: Partial<Product>) {
  const errors: string[] = []
  if (!product.sku) {
    errors.push('SKU is required')
  }
  if (!product.name) {
    errors.push('Name is required')
  }
  if (!product.dimensions?.width || !product.dimensions?.height || !product.dimensions?.depth) {
    errors.push('Dimensions are required')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export function validateProjectFile(value: unknown): value is Project {
  if (!value || typeof value !== 'object') {
    return false
  }

  const project = value as Project
  return Boolean(project.id && project.name && project.palletConfig && project.products && project.placements)
}
