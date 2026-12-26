import {
  AIRPORTS,
  DESK_PLACES,
  EXPERIENCE_KINDS,
  INTERESTS,
  MAX_GUESTS,
  MAX_PASSENGERS,
  type DeskErrors,
  type DeskTab,
  type DeskValues,
} from '@/lib/travelDesk'
import { InputField, SelectField, SubmitButton } from './fields'

export interface DeskFormProps<T extends DeskTab> {
  values: DeskValues[T]
  errors: DeskErrors<T>
  today: string
  onChange: (patch: Partial<DeskValues[T]>) => void
}

const anywhere = [{ id: '', label: 'Anywhere in Nepal' }, ...DESK_PLACES]
const row = 'grid gap-3 sm:grid-cols-2'

export function ExploreFields({ values, errors, today, onChange }: DeskFormProps<'explore'>) {
  return (
    <div className={`${row} lg:grid-cols-[1.2fr_1.2fr_1fr_auto]`}>
      <SelectField name="place" label="Where to?" value={values.place} onChange={(place) => onChange({ place })} options={anywhere} />
      <SelectField name="interest" label="Interest" value={values.interest} onChange={(interest) => onChange({ interest })} options={INTERESTS} />
      <InputField name="date" label="Travel date" type="date" min={today} value={values.date} error={errors.date} onChange={(date) => onChange({ date })} />
      <SubmitButton>Search</SubmitButton>
    </div>
  )
}

export function FlightFields({ values, errors, today, onChange }: DeskFormProps<'flights'>) {
  return (
    <div className={`${row} lg:grid-cols-6`}>
      <SelectField name="from" label="From" className="lg:col-span-3" value={values.from} onChange={(from) => onChange({ from })} options={AIRPORTS} />
      <SelectField name="to" label="To" className="lg:col-span-3" value={values.to} error={errors.to} onChange={(to) => onChange({ to })} options={AIRPORTS} />
      <InputField name="depart" label="Depart" type="date" className="lg:col-span-2" min={today} value={values.depart} error={errors.depart} onChange={(depart) => onChange({ depart })} />
      <InputField name="ret" label="Return (optional)" type="date" className="lg:col-span-2" min={values.depart || today} value={values.ret} error={errors.ret} onChange={(ret) => onChange({ ret })} />
      <InputField name="passengers" label="Passengers" type="number" inputMode="numeric" min={1} max={MAX_PASSENGERS} value={values.passengers} error={errors.passengers} onChange={(passengers) => onChange({ passengers })} />
      <SubmitButton>Check route</SubmitButton>
    </div>
  )
}

export function StayFields({ values, errors, today, onChange }: DeskFormProps<'stays'>) {
  return (
    <div className={`${row} lg:grid-cols-[1.3fr_1fr_1fr_0.7fr_auto]`}>
      <SelectField name="place" label="Destination" value={values.place} onChange={(place) => onChange({ place })} options={anywhere} />
      <InputField name="checkIn" label="Check-in" type="date" min={today} value={values.checkIn} error={errors.checkIn} onChange={(checkIn) => onChange({ checkIn })} />
      <InputField name="checkOut" label="Check-out" type="date" min={values.checkIn || today} value={values.checkOut} error={errors.checkOut} onChange={(checkOut) => onChange({ checkOut })} />
      <InputField name="guests" label="Guests" type="number" inputMode="numeric" min={1} max={MAX_GUESTS} value={values.guests} error={errors.guests} onChange={(guests) => onChange({ guests })} />
      <SubmitButton>Find stays</SubmitButton>
    </div>
  )
}

export function ExperienceFields({ values, errors, today, onChange }: DeskFormProps<'experiences'>) {
  return (
    <div className={`${row} lg:grid-cols-[1.2fr_1.2fr_1fr_auto]`}>
      <SelectField name="kind" label="Category" value={values.kind} onChange={(kind) => onChange({ kind })} options={EXPERIENCE_KINDS} />
      <SelectField name="place" label="Destination" value={values.place} onChange={(place) => onChange({ place })} options={anywhere} />
      <InputField name="date" label="Date (optional)" type="date" min={today} value={values.date} error={errors.date} onChange={(date) => onChange({ date })} />
      <SubmitButton>Show experiences</SubmitButton>
    </div>
  )
}
