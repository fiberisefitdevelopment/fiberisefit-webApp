'use client'

import { ShoppingCart, Tag } from 'lucide-react'
import { useOrders } from '@/hooks/useOrders'
import { AccountPulse } from '@/components/account/AccountChrome'
import { useCustomerName } from '@/components/account/useCustomerName'
import Link from 'next/link'

export default function AccountHomePage() {
  const { rawOrders, loading } = useOrders()
  const { name, loaded: nameLoaded } = useCustomerName()
  const orderCount = rawOrders.length
  const couponCount = 0

  return (
    <div>
      <div className="mb-6">
        {nameLoaded ? (
          <>
            <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">
              {name ? `Hi, ${name}` : 'Hi there'}
            </h2>
            <p className="mt-1 text-sm text-[#7A7A7A]">
              {name ? (
                'Welcome back to your Fiberise account.'
              ) : (
                <>
                  Add your name in{' '}
                  <Link href="/account/details" className="font-medium text-[#111111] underline">
                    My profile
                  </Link>{' '}
                  so we can greet you here.
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <AccountPulse className="h-7 w-40" />
            <AccountPulse className="mt-2 h-4 w-56" />
          </>
        )}
      </div>
      {loading ? (
        <div className="grid overflow-hidden rounded-xl border border-[#EBEBEB] sm:grid-cols-2">
          <div className="flex items-center justify-between p-6">
            <div>
              <AccountPulse className="h-8 w-10" />
              <AccountPulse className="mt-2 h-4 w-24" />
            </div>
            <AccountPulse className="h-8 w-8" />
          </div>
          <div className="flex items-center justify-between border-t border-[#EBEBEB] p-6 sm:border-l sm:border-t-0">
            <div>
              <AccountPulse className="h-8 w-10" />
              <AccountPulse className="mt-2 h-4 w-28" />
            </div>
            <AccountPulse className="h-8 w-8" />
          </div>
        </div>
      ) : (
        <div className="grid overflow-hidden rounded-xl border border-[#EBEBEB] sm:grid-cols-2">
          <div className="flex items-center justify-between p-6">
            <div>
              <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                {orderCount}
              </p>
              <p className="mt-2 text-sm text-[#7A7A7A]">Total orders</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-[#BDBDBD]" strokeWidth={1.25} />
          </div>
          <div className="flex items-center justify-between border-t border-[#EBEBEB] p-6 sm:border-l sm:border-t-0">
            <div>
              <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                {couponCount}
              </p>
              <p className="mt-2 text-sm text-[#7A7A7A]">Discount coupons</p>
            </div>
            <Tag className="h-8 w-8 text-[#BDBDBD]" strokeWidth={1.25} />
          </div>
        </div>
      )}
    </div>
  )
}
