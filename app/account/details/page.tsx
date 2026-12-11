'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useState, useEffect, useRef } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { updateProfile } from 'firebase/auth'
import { BirthDatePicker } from '@/components/account/BirthDatePicker'

const GENDER_OPTIONS = ['Female', 'Male', 'Other', 'Prefer not to say'] as const
const DIET_OPTIONS = ['Veg', 'Non-Veg', 'Eggetarian', 'Vegan', 'Non-Vegan'] as const
const GOAL_OPTIONS = [
  'Weight management',
  'Appetite control',
  'Gut health',
  'Energy & focus',
  'General wellness',
] as const

function ProfileSelect({
  id,
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  placeholder: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#4A4A4A]">
        {label}
      </label>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between rounded-2xl border border-[#E4E0D6] bg-[#FAF8F3] px-4 py-3 text-left text-[#171717] outline-none focus:border-[#111111]"
      >
        <span className={value ? 'text-[#171717]' : 'text-[#B4AEA6]'}>{value || placeholder}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#8A8A8A] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-2xl border border-[#E4E0D6] bg-white py-1 shadow-[0_12px_40px_-16px_rgba(15,28,33,0.35)]"
        >
          {options.map((option) => {
            const selected = value === option
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm ${
                    selected ? 'bg-[#111111] text-white' : 'text-[#171717] hover:bg-[#F6F6F6]'
                  }`}
                >
                  {option}
                  {selected ? <Check className="h-4 w-4" strokeWidth={2} /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

interface SavedAddress {
  address1: string
  address2: string
  city: string
  province: string
  zip: string
  country: string
}

const emptyAddress = (): SavedAddress => ({
  address1: '',
  address2: '',
  city: '',
  province: '',
  zip: '',
  country: 'India',
})

interface UserProfile {
  firstName: string
  lastName: string
  displayName: string
  phone: string | null
  dateOfBirth?: string
  gender?: string
  dietPreference?: string
  email?: string
  healthGoal?: string
  address: SavedAddress
}

export default function AccountDetailsPage() {
  const { phone, user, getIdToken } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [gender, setGender] = useState('')
  const [dietPreference, setDietPreference] = useState('')
  const [email, setEmail] = useState('')
  const [healthGoal, setHealthGoal] = useState('')
  const [address, setAddress] = useState<SavedAddress>(emptyAddress)
  const [pinLookup, setPinLookup] = useState<'idle' | 'loading' | 'error'>('idle')
  const pinRequestRef = useRef(0)

  const displayPhone = profile?.phone ?? phone ?? ''

  const handlePinChange = (value: string) => {
    const zip = value.replace(/\D/g, '').slice(0, 6)
    setAddress((current) => ({ ...current, zip }))
    if (zip.length !== 6) {
      setPinLookup('idle')
      return
    }
    const requestId = pinRequestRef.current + 1
    pinRequestRef.current = requestId
    setPinLookup('loading')
    void fetch(`/api/pincode/${zip}`)
      .then(async (response) => {
        if (pinRequestRef.current !== requestId) return
        if (!response.ok) {
          setPinLookup('error')
          return
        }
        const data = (await response.json()) as { city?: string; state?: string }
        setAddress((current) =>
          current.zip === zip
            ? {
                ...current,
                city: data.city || current.city,
                province: data.state || current.province,
                country: 'India',
              }
            : current
        )
        setPinLookup('idle')
      })
      .catch(() => {
        if (pinRequestRef.current === requestId) setPinLookup('error')
      })
  }

  useEffect(() => {
    let cancelled = false
    async function fetchProfile() {
      const token = await getIdToken()
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const res = await fetch('/api/user', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          setLoading(false)
          return
        }
        const data = await res.json()
        if (!cancelled) {
          setProfile(data)
          setFirstName(data.firstName ?? '')
          setLastName(data.lastName ?? '')
          setDateOfBirth(data.dateOfBirth ?? '')
          setGender(data.gender ?? '')
          setDietPreference(data.dietPreference ?? '')
          setEmail(data.email ?? '')
          setHealthGoal(data.healthGoal ?? '')
          setAddress({ ...emptyAddress(), ...(data.address ?? {}) })
        }
      } catch {
        if (!cancelled) setProfile(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchProfile()
    return () => {
      cancelled = true
    }
  }, [getIdToken])

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setSaving(true)
    try {
      const token = await getIdToken()
      if (!token) {
        setMessage({ type: 'error', text: 'Not signed in.' })
        return
      }
      const res = await fetch('/api/user', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: firstName.trim(),
          dateOfBirth,
          gender,
          dietPreference,
          email: email.trim(),
          healthGoal,
          address: {
            address1: address.address1.trim(),
            address2: address.address2.trim(),
            city: address.city.trim(),
            province: address.province.trim(),
            zip: address.zip.trim(),
            country: address.country.trim() || 'India',
          },
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setMessage({ type: 'error', text: err.error || 'Failed to save.' })
        return
      }
      setMessage({ type: 'success', text: 'Details saved.' })
      setProfile((p) =>
        p
          ? {
              ...p,
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              displayName: firstName.trim(),
              dateOfBirth,
              gender,
              dietPreference,
              email: email.trim(),
              healthGoal,
              address: {
                address1: address.address1.trim(),
                address2: address.address2.trim(),
                city: address.city.trim(),
                province: address.province.trim(),
                zip: address.zip.trim(),
                country: address.country.trim() || 'India',
              },
            }
          : null
      )
      if (user && firstName.trim()) {
        try {
          await updateProfile(user, { displayName: firstName.trim() })
        } catch {
          // Firestore is source of truth; displayName in Auth is best-effort
        }
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save.' })
    } finally {
      setSaving(false)
    }
  }

  const fieldClass =
    'w-full rounded-2xl border border-[#E4E0D6] bg-[#FAF8F3] px-4 py-3 text-[#171717] outline-none focus:border-[#4E624C]'
  const labelClass = 'mb-1.5 block text-sm font-medium text-[#4A4A4A]'

  if (loading) {
    return (
      <div>
        <div className="mb-6 border-b border-[#EEEEEE] pb-4">
          <div className="h-7 w-32 animate-pulse rounded-md bg-[#EFEFEF]" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i}>
              <div className="mb-2 h-3 w-20 animate-pulse rounded bg-[#EFEFEF]" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-[#EFEFEF]" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 border-b border-[#EEEEEE] pb-4">
        <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">My profile</h2>
      </div>
      <p className="mb-6 text-sm text-[#7A7A7A]">
        A little more about you helps us recommend the right FYBER ritual.
      </p>

      <form onSubmit={handleSaveDetails} className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            First name <span className="text-red-500">*</span>
          </label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Last name <span className="text-red-500">*</span>
          </label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone number (login)
          </label>
          <input
            id="phone"
            type="tel"
            value={displayPhone}
            readOnly
            className={`${fieldClass} cursor-not-allowed text-[#8A8A8A]`}
          />
        </div>
        <div>
          <label htmlFor="displayName" className={labelClass}>
            Display name
          </label>
          <input
            id="displayName"
            type="text"
            value={firstName}
            readOnly
            className={`${fieldClass} cursor-not-allowed text-[#8A8A8A]`}
          />
          <p className="mt-1 text-xs text-[#8A8A8A]">Taken from your first name.</p>
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="dateOfBirth" className={labelClass}>
            Date of birth
          </label>
          <BirthDatePicker id="dateOfBirth" value={dateOfBirth} onChange={setDateOfBirth} />
        </div>
        <ProfileSelect
          id="gender"
          label="Gender"
          value={gender}
          placeholder="Select gender"
          options={GENDER_OPTIONS}
          onChange={setGender}
        />
        <ProfileSelect
          id="dietPreference"
          label="Diet preference"
          value={dietPreference}
          placeholder="Select diet"
          options={DIET_OPTIONS}
          onChange={setDietPreference}
        />
        <ProfileSelect
          id="healthGoal"
          label="Primary goal"
          value={healthGoal}
          placeholder="What are you here for?"
          options={GOAL_OPTIONS}
          onChange={setHealthGoal}
        />
        <div>
          <label htmlFor="zip" className={labelClass}>
            PIN code
          </label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={address.zip}
            onChange={(e) => handlePinChange(e.target.value)}
            className={fieldClass}
          />
          <p className="mt-1 text-xs text-[#8A8A8A]">
            {pinLookup === 'loading'
              ? 'Finding city and state…'
              : pinLookup === 'error'
                ? 'No city found for this PIN code. You can type them below.'
                : 'Enter a 6-digit PIN to fill city and state.'}
          </p>
        </div>
        <div>
          <label htmlFor="country" className={labelClass}>
            Country
          </label>
          <input
            id="country"
            type="text"
            value={address.country}
            onChange={(e) => setAddress((current) => ({ ...current, country: e.target.value }))}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            value={address.city}
            onChange={(e) => setAddress((current) => ({ ...current, city: e.target.value }))}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="province" className={labelClass}>
            State
          </label>
          <input
            id="province"
            type="text"
            autoComplete="address-level1"
            value={address.province}
            onChange={(e) => setAddress((current) => ({ ...current, province: e.target.value }))}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="address1" className={labelClass}>
            Address
          </label>
          <input
            id="address1"
            type="text"
            value={address.address1}
            onChange={(e) => setAddress((current) => ({ ...current, address1: e.target.value }))}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="address2" className={labelClass}>
            Apartment, suite, etc. (optional)
          </label>
          <input
            id="address2"
            type="text"
            value={address.address2}
            onChange={(e) => setAddress((current) => ({ ...current, address2: e.target.value }))}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save details'}
          </button>
          {message && (
            <p
              className={`rounded-lg px-4 py-2 text-sm ${
                message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              }`}
            >
              {message.text}
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
