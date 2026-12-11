import { jsPDF } from 'jspdf'
import { paymentMethodLabel } from '@/lib/orders/payment-method'
import { INVOICE_COMPANY } from '@/lib/orders/invoice-company'

type InvoiceAddress = {
  name?: string | null
  address1?: string | null
  address2?: string | null
  city?: string | null
  province?: string | null
  zip?: string | null
  country?: string | null
  phone?: string | null
} | null

export type InvoiceOrder = {
  id: string
  orderNumber: string
  email: string | null
  createdAt: string
  financialStatus?: string
  paymentGatewayNames?: string[]
  totalAmount: number
  shippingAddress: InvoiceAddress
  billingAddress: InvoiceAddress
  items: { title: string; quantity: number; price: number }[]
}

const GREEN: [number, number, number] = [15, 74, 56]
const MUTED: [number, number, number] = [90, 90, 90]
const INK: [number, number, number] = [28, 28, 28]
const LINE: [number, number, number] = [210, 216, 210]
const NOTES_BG: [number, number, number] = [236, 243, 236]
const TOTAL_BG: [number, number, number] = [232, 239, 232]

function money(amount: number) {
  return `INR ${amount.toFixed(2)}`
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function formatPhone(phone?: string | null) {
  const digits = (phone || '').replace(/\D/g, '')
  if (digits.length < 10) return phone || ''
  const last10 = digits.slice(-10)
  return `+91 ${last10}`
}

function onesWords(n: number) {
  return [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ][n] || ''
}

function tensWords(n: number) {
  if (n < 20) return onesWords(n)
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  return `${tens[Math.floor(n / 10)]}${n % 10 ? `-${onesWords(n % 10)}` : ''}`
}

function chunkToWords(n: number) {
  if (n === 0) return ''
  if (n < 20) return onesWords(n)
  if (n < 100) return tensWords(n)
  return `${onesWords(Math.floor(n / 100))} Hundred${n % 100 ? ` ${tensWords(n % 100)}` : ''}`
}

function amountInWords(amount: number) {
  const rupees = Math.floor(Math.round(amount * 100) / 100)
  if (rupees === 0) return 'Rupees Zero Only'
  const crore = Math.floor(rupees / 10000000)
  const lakh = Math.floor((rupees % 10000000) / 100000)
  const thousand = Math.floor((rupees % 100000) / 1000)
  const rest = rupees % 1000
  const parts: string[] = []
  if (crore) parts.push(`${chunkToWords(crore)} Crore`)
  if (lakh) parts.push(`${chunkToWords(lakh)} Lakh`)
  if (thousand) parts.push(`${chunkToWords(thousand)} Thousand`)
  if (rest) parts.push(chunkToWords(rest))
  return `Rupees ${parts.join(' ')} Only`
}

function isUttarPradesh(address: InvoiceAddress) {
  const province = (address?.province || '').toLowerCase()
  return province.includes('uttar pradesh') || province.includes('up')
}

async function loadLogoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch(INVOICE_COMPANY.logoPath)
    if (!res.ok) return null
    const blob = await res.blob()
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

function drawAddressBlock(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  address: InvoiceAddress,
  email?: string | null
) {
  const lines = [
    address?.name || '',
    [address?.address1, address?.address2].filter(Boolean).join(', '),
    [address?.city, address?.province, address?.zip].filter(Boolean).join(', '),
    address?.country || '',
    address?.phone ? `Phone: ${formatPhone(address.phone)}` : '',
    email ? `Email: ${email}` : '',
  ].filter(Boolean)

  let cursor = y
  lines.forEach((line, index) => {
    doc.setFont('helvetica', index === 0 ? 'bold' : 'normal')
    const wrapped = doc.splitTextToSize(line, width)
    doc.text(wrapped, x, cursor)
    cursor += wrapped.length * 4.4
  })
  return cursor
}

export async function downloadOrderInvoicePdf(order: InvoiceOrder) {
  const orderNumber = order.orderNumber?.replace(/^#/, '') || order.id
  const payment = paymentMethodLabel(order)
  const paid = (order.financialStatus || '').toUpperCase() === 'PAID'
  const paymentStatus = paid ? 'Paid' : payment.includes('COD') ? 'Due on delivery' : 'Pending'
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 14
  const contentWidth = pageWidth - margin * 2
  const footerH = 10
  let y = 14

  const logo = await loadLogoDataUrl()
  if (logo) {
    doc.addImage(logo, 'PNG', margin, 10, 52, 14)
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(...GREEN)
    doc.text(INVOICE_COMPANY.brand, margin, 18)
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(...GREEN)
  doc.text('TAX INVOICE', pageWidth - margin, 18, { align: 'right' })

  y = 28
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(...MUTED)
  doc.text(INVOICE_COMPANY.tagline, margin, y)

  y = 36
  const leftX = margin
  const rightX = pageWidth - margin
  doc.setFontSize(8)
  doc.setTextColor(...INK)
  const companyLines = [
    INVOICE_COMPANY.legalName,
    INVOICE_COMPANY.address1,
    INVOICE_COMPANY.address2,
    `${INVOICE_COMPANY.email}  |  ${INVOICE_COMPANY.phone}`,
    `GSTIN: ${INVOICE_COMPANY.gstin}  |  State: ${INVOICE_COMPANY.state}  |  State Code: ${INVOICE_COMPANY.stateCode}`,
    `PAN: ${INVOICE_COMPANY.pan}  |  CIN: ${INVOICE_COMPANY.cin}`,
  ]
  companyLines.forEach((line) => {
    doc.text(line, leftX, y)
    y += 4.2
  })

  const meta = [
    [`Invoice no.`, `INV-${orderNumber}`],
    [`Invoice date`, formatDate(order.createdAt)],
    [`Order no.`, `#${orderNumber}`],
    [`Payment mode`, payment],
    [`Payment status`, paymentStatus],
  ]
  let metaY = 36
  meta.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...MUTED)
    const valueText = value
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...INK)
    doc.text(valueText, rightX, metaY, { align: 'right' })
    const valueWidth = doc.getTextWidth(valueText)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...MUTED)
    doc.text(`${label} `, rightX - valueWidth - 1.5, metaY, { align: 'right' })
    metaY += 4.4
  })

  y = Math.max(y, metaY) + 4
  doc.setDrawColor(...LINE)
  doc.setLineWidth(0.4)
  doc.line(margin, y, pageWidth - margin, y)
  y += 6

  const boxH = 38
  const boxW = contentWidth / 2
  doc.setDrawColor(...LINE)
  doc.rect(margin, y, boxW, boxH)
  doc.rect(margin + boxW, y, boxW, boxH)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(...MUTED)
  doc.text('BILL TO', margin + 4, y + 5)
  doc.text('SHIP TO', margin + boxW + 4, y + 5)
  doc.setFontSize(8.5)
  doc.setTextColor(...INK)
  const bill = order.billingAddress || order.shippingAddress
  const ship = order.shippingAddress || order.billingAddress
  drawAddressBlock(doc, margin + 4, y + 11, boxW - 8, bill, order.email)
  drawAddressBlock(doc, margin + boxW + 4, y + 11, boxW - 8, ship)
  y += boxH + 8

  const headers = ['DESCRIPTION', 'HSN/SAC', 'QTY', 'UNIT PRICE', 'TAX', 'AMOUNT']
  const colW = [62, 26, 14, 28, 24, 28]
  const tableX = margin
  const rowH = 8
  doc.setFillColor(...GREEN)
  doc.rect(tableX, y, contentWidth, rowH, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.2)
  doc.setTextColor(255, 255, 255)
  let x = tableX + 3
  headers.forEach((header, i) => {
    const align = i === 0 ? 'left' : 'right'
    if (align === 'left') doc.text(header, x, y + 5.3)
    else doc.text(header, x + colW[i] - 3, y + 5.3, { align: 'right' })
    x += colW[i]
  })
  y += rowH

  const items = order.items?.length
    ? order.items
    : [{ title: 'Fiberise Fit product', quantity: 1, price: order.totalAmount }]
  const subtotal = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0)
  const shipping = Math.max(0, (order.totalAmount || 0) - subtotal)
  const grand = order.totalAmount || 0
  const taxable = grand / (1 + INVOICE_COMPANY.gstRate)
  const taxAmount = grand - taxable
  const intraState = isUttarPradesh(ship)
  const sameStateTax = taxAmount / 2

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...INK)
  items.forEach((item, index) => {
    if (y > pageHeight - 70) {
      doc.addPage()
      y = 16
    }
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 248)
      doc.rect(tableX, y, contentWidth, 12, 'F')
    }
    const qty = item.quantity || 1
    let cx = tableX + 3
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text(item.title || 'Item', cx, y + 5)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(...MUTED)
    doc.text('Fiberise Fit product', cx, y + 9.5)
    doc.setTextColor(...INK)
    doc.setFontSize(8)
    const values = [
      '',
      INVOICE_COMPANY.hsn,
      String(qty),
      money(item.price || 0),
      intraState ? 'CGST+SGST' : 'IGST',
      money((item.price || 0) * qty),
    ]
    cx = tableX
    values.forEach((value, i) => {
      if (i > 0) doc.text(value, cx + colW[i] - 3, y + 7, { align: 'right' })
      cx += colW[i]
    })
    y += 12
  })

  y += 4
  const totals = [
    ['Subtotal', money(subtotal)],
    ['Discount', money(0)],
    ['Shipping', shipping > 0 ? money(shipping) : 'Free'],
    ['Taxable value', money(taxable)],
    intraState
      ? ['CGST (9%) / SGST (9%)', `${money(sameStateTax)} / ${money(sameStateTax)}`]
      : ['IGST (18%)', money(taxAmount)],
  ]
  totals.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(...INK)
    doc.text(label, pageWidth - margin - 62, y)
    doc.text(value, pageWidth - margin, y, { align: 'right' })
    y += 5.2
  })
  doc.setFillColor(...TOTAL_BG)
  doc.rect(pageWidth - margin - 90, y - 4, 90, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('GRAND TOTAL', pageWidth - margin - 62, y + 1.5)
  doc.text(money(grand), pageWidth - margin, y + 1.5, { align: 'right' })
  y += 14

  const notesH = 28
  doc.setFillColor(...NOTES_BG)
  doc.rect(margin, y, contentWidth, notesH, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(...GREEN)
  doc.text('PAYMENT & ORDER NOTES', margin + 4, y + 6)
  doc.text('AMOUNT IN WORDS', margin + contentWidth / 2 + 4, y + 6)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...INK)
  const notes = [
    `Payment method: ${payment}`,
    `Amount payable${paid ? '' : ' on delivery'}: ${money(grand)}`,
    `For order or product support, contact ${INVOICE_COMPANY.email} or ${INVOICE_COMPANY.phone}.`,
  ]
  let ny = y + 11
  notes.forEach((line) => {
    doc.text(doc.splitTextToSize(line, contentWidth / 2 - 10), margin + 4, ny)
    ny += 5
  })
  doc.setFont('helvetica', 'bold')
  doc.text(
    doc.splitTextToSize(amountInWords(grand), contentWidth / 2 - 12),
    margin + contentWidth / 2 + 4,
    y + 12
  )
  y += notesH + 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...INK)
  doc.text('Thank you for choosing Fiberise Fit.', margin, y)
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(...MUTED)
  doc.text(
    'This is a computer-generated invoice. Please retain this invoice for your records. GST is included in the order total as applicable.',
    margin,
    y,
    { maxWidth: contentWidth }
  )

  doc.setFillColor(...GREEN)
  doc.rect(0, pageHeight - footerH, pageWidth, footerH, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(255, 255, 255)
  doc.text(`${INVOICE_COMPANY.brand}  |  ${INVOICE_COMPANY.email}`, margin, pageHeight - 4)
  doc.text('Thank you for your order', pageWidth - margin, pageHeight - 4, { align: 'right' })

  doc.save(`Fiberise-Invoice-${orderNumber}.pdf`)
}
