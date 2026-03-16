export interface Company {
  id: string
  name: string
  slug: string
  owner_email: string
  created_at: string
}

export interface Location {
  id: string
  company_id: string
  name: string
  address: string | null
  created_at: string
}

export interface Zone {
  id: string
  location_id: string
  name: string
  checklist: string[]
  sort_order: number
}

export interface Cleaner {
  id: string
  company_id: string
  name: string
  email: string | null
  phone: string | null
  created_at: string
}

export interface Job {
  id: string
  company_id: string
  location_id: string
  cleaner_id: string | null
  clean_token: string
  report_token: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'reviewed' | 'disputed'
  scheduled_date: string | null
  started_at: string | null
  completed_at: string | null
  cleaner_signature: string | null
  cleaner_signed_at: string | null
  client_rating: number | null
  client_notes: string | null
  client_signature: string | null
  client_signed_at: string | null
  created_at: string
}

export interface ZoneCompletion {
  id: string
  job_id: string
  zone_id: string
  before_photo_url: string | null
  after_photo_url: string | null
  before_photo_at: string | null
  after_photo_at: string | null
  before_gps: { lat: number; lng: number } | null
  after_gps: { lat: number; lng: number } | null
  tasks_completed: string[]
  completed_at: string | null
  rating: number | null
  notes: string | null
}
