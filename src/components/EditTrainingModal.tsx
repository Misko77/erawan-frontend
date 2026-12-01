import { Button, Group, Modal, Select, Stack, TextInput } from '@mantine/core'
import { DatePickerInput } from '@mantine/dates'
import { useState } from 'react'
import { trainingTypeOptions, updateTraining, type Training, type TrainingType } from '../api/trainings.ts'
import ErrorAlert from './ErrorAlert.tsx'

/** Edits a training's date and type. Open while `training` is set; render with `key={training?.id}` so state resets per training. */
function EditTrainingModal({
  training,
  onClose,
  onSaved,
}: {
  training: Training | undefined
  onClose: () => void
  onSaved: () => void
}) {
  const [date, setDate] = useState<string | null>(training?.date ?? null)
  const [type, setType] = useState<TrainingType | null>(training?.type ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<Error>()

  const changed = date !== training?.date || type !== training?.type

  const handleSave = async () => {
    if (!training || !date || !type) return
    setSaving(true)
    setError(undefined)
    try {
      await updateTraining(training.id, { date, type })
      onSaved()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal opened={training !== undefined} onClose={onClose} title="Upraviť tréning"
      centered
      // Modal already renders the title as <h2>; style it as a heading instead of nesting a <Title>.
      styles={{ title: { fontSize: 'var(--mantine-h3-font-size)', fontWeight: 'var(--mantine-h3-font-weight)' } }}
    >
      {training && (
        <Stack>
          {error && <ErrorAlert error={error} title="Uloženie zlyhalo" />}
          <TextInput label="Vytvoril" value={training.createdBy} readOnly />
          <DatePickerInput
            label="Dátum"
            valueFormat="DD.MM.YYYY"
            placeholder="dd.mm.rrrr"
            value={date}
            onChange={setDate}
            error={!date ? 'Zadajte dátum' : undefined}
          />
          <Select
            label="Typ"
            data={trainingTypeOptions}
            value={type}
            onChange={(value) => setType(value as TrainingType | null)}
            allowDeselect={false}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose} disabled={saving}>
              Zrušiť
            </Button>
            <Button onClick={handleSave} loading={saving} disabled={!date || !type || !changed}>
              Uložiť
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  )
}

export default EditTrainingModal
