export function paymentMethodLabel(order: {
  paymentGatewayNames?: string[] | null
  financialStatus?: string | null
}): string {
  const names = (order.paymentGatewayNames || []).filter(Boolean)
  const joined = names.join(' ').toLowerCase()
  if (joined.includes('cash') || joined.includes('cod')) return 'Cash on Delivery (COD)'
  if (names.length > 0) return names.join(', ')

  const financial = (order.financialStatus || '').toUpperCase()
  if (financial === 'PAID' || financial === 'PARTIALLY_REFUNDED' || financial === 'REFUNDED') {
    return 'Prepaid'
  }
  return 'Cash on Delivery (COD)'
}
