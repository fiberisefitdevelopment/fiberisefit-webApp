import { Award } from 'lucide-react'
import { AccountSectionTitle } from '@/components/account/AccountChrome'

export default function AccountMembershipPage() {
  return (
    <div>
      <AccountSectionTitle>Memberships</AccountSectionTitle>
      <div className="flex min-h-[340px] flex-col items-center justify-center px-4 text-center">
        <Award className="h-14 w-14 text-[#E4E4E4]" strokeWidth={1} />
        <p className="mt-4 text-sm text-[#8A8A8A]">Coming soon...</p>
      </div>
    </div>
  )
}
