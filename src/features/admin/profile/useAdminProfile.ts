import { useCallback, useEffect, useState } from 'react'
import { getProfileErrorMessage, profileApi } from './profileApi'
import type { AdminProfile } from './types'

type Options = {
  enabled?: boolean
}

function mapProfile(data: {
  fullName: string
  email: string
  phone: string
  contactEmail: string
  avatarUrl?: string | null
  role?: string
}): AdminProfile {
  return {
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    contactEmail: data.contactEmail,
    avatarUrl: data.avatarUrl ?? null,
    role: data.role || 'Admin',
  }
}

export function useAdminProfile({ enabled = true }: Options = {}) {
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1)
  }, [])

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError(null)

    void profileApi
      .getProfile()
      .then((data) => {
        if (!active) return
        setProfile(mapProfile(data))
      })
      .catch((err: unknown) => {
        if (!active) return
        setProfile(null)
        setError(
          getProfileErrorMessage(err, 'Unable to load your profile right now.'),
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [enabled, reloadKey])

  const saveProfile = useCallback(async (next: Omit<AdminProfile, 'role'>) => {
    setSaving(true)
    setError(null)

    try {
      const saved = await profileApi.updateProfile({
        fullName: next.fullName,
        email: next.email,
        phone: next.phone,
        contactEmail: next.contactEmail,
        avatarUrl: next.avatarUrl,
      })
      const profile = mapProfile(saved)
      setProfile(profile)
      return profile
    } catch (err: unknown) {
      const message = getProfileErrorMessage(
        err,
        'Unable to save your profile. Please try again.',
      )
      setError(message)
      throw new Error(message)
    } finally {
      setSaving(false)
    }
  }, [])

  return {
    profile,
    loading,
    saving,
    error,
    saveProfile,
    reload,
  }
}
