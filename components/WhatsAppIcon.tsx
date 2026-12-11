import Image from 'next/image'

type WhatsAppIconProps = {
  className?: string
  size?: number
}

export default function WhatsAppIcon({
  className = 'h-[18px] w-[18px]',
  size = 18,
}: WhatsAppIconProps) {
  return (
    <Image
      src="/icons/whatsapp.png"
      alt=""
      width={size}
      height={size}
      className={`object-contain ${className}`}
      aria-hidden
    />
  )
}
