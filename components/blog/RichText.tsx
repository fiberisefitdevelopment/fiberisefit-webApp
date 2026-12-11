import { cn } from '@/lib/utils'

export default function RichText({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={cn(
        // Core typography plugin setup
        'prose prose-lg max-w-none w-full prose-stone break-words font-sans',
        '[&>*]:max-w-full [&>table]:overflow-x-auto',

        'prose-headings:font-sans prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-[#122232]',
        'prose-h2:text-xl md:prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4 prose-h2:scroll-m-24',
        'prose-h3:text-base md:prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-3 prose-h3:scroll-m-24',

        // Links
        'prose-a:text-fyber-emerald-forest prose-a:no-underline hover:prose-a:underline hover:prose-a:decoration-2 hover:prose-a:underline-offset-4 prose-a:transition-all prose-a:duration-200',

        // Lists
        'prose-li:text-gray-700 prose-ul:list-disc prose-ol:list-decimal',

        // Paragraphs
        'prose-p:text-[#122232]/80 prose-p:text-sm md:prose-p:text-[15px] prose-p:leading-relaxed prose-p:mb-4',

        // Images (if inserted inside the content)
        'prose-img:rounded-2xl prose-img:shadow-sm prose-img:mx-auto',

        // Blockquotes
        'prose-blockquote:border-l-4 prose-blockquote:border-fyber-emerald-forest prose-blockquote:bg-fyber-ivory-dream prose-blockquote:px-6 prose-blockquote:py-2 prose-blockquote:text-gray-800 prose-blockquote:font-medium prose-blockquote:not-italic',

        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
