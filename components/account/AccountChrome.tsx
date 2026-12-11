import type { ReactNode } from 'react'

export function AccountSectionTitle({
  children,
  action,
}: {
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-3 border-b border-[#EEEEEE] pb-4">
      <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">{children}</h2>
      {action}
    </div>
  )
}

export function AccountPulse({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#EFEFEF] ${className}`} />
}

export function AccountDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-white pb-20 pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <AccountPulse className="mb-6 h-9 w-48" />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div className="w-full rounded-xl border border-[#EBEBEB] p-5 lg:w-[240px]">
            <AccountPulse className="mb-6 h-14 w-14 rounded-full" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <AccountPulse key={i} className="mb-3 h-10 w-full" />
            ))}
          </div>
          <div className="min-w-0 flex-1 rounded-xl border border-[#EBEBEB] p-6 sm:p-8">
            <div className="grid overflow-hidden rounded-xl border border-[#EBEBEB] sm:grid-cols-2">
              <div className="flex items-center justify-between p-6">
                <div>
                  <AccountPulse className="h-8 w-12" />
                  <AccountPulse className="mt-2 h-4 w-24" />
                </div>
                <AccountPulse className="h-8 w-8 rounded" />
              </div>
              <div className="flex items-center justify-between border-t border-[#EBEBEB] p-6 sm:border-l sm:border-t-0">
                <div>
                  <AccountPulse className="h-8 w-12" />
                  <AccountPulse className="mt-2 h-4 w-28" />
                </div>
                <AccountPulse className="h-8 w-8 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
