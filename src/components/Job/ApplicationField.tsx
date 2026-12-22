import React, { useEffect, useState } from 'react'
import { IconUpload } from '@posthog/icons'
import { Field } from 'components/UI/Field'
import { Input } from 'components/UI/Input'
import { RadioGroup } from 'components/UI/Radio'
import { Select } from 'components/UI/Select'
import { fieldGroupSurface } from 'components/UI/styles'
import { Textarea } from 'components/UI/Textarea'

const MAX_RADIO_OPTIONS = 3
const MAX_PAIRED_TITLE_LENGTH = 45
const MAX_PLACEHOLDER_LENGTH = 30

export interface AshbyField {
    isRequired: boolean
    descriptionPlain?: string | null
    field: {
        type: string
        title: string
        path: string
        selectableValues?: { label: string; value: string }[] | null
    }
}

const canPair = ({ field }: AshbyField): boolean =>
    ['string', 'email', 'url'].includes(field.type.toLowerCase()) &&
    field.title.trim().length <= MAX_PAIRED_TITLE_LENGTH

export const pairShortFields = (fields: AshbyField[]): AshbyField[][] =>
    fields.reduce<AshbyField[][]>((rows, field) => {
        const previousRow = rows[rows.length - 1]
        if (previousRow?.length === 1 && canPair(previousRow[0]) && canPair(field)) {
            previousRow.push(field)
        } else {
            rows.push([field])
        }
        return rows
    }, [])

interface ControlProps {
    label: React.ReactNode
    description?: string
    name: string
    required: boolean
    defaultValue?: string
    onValueChange: (value: string | null) => void
}

interface ApplicationFieldProps extends AshbyField {
    draftAnswer?: string
    onAnswer: (answer: string) => void
}

const requirePdf = (value: unknown): string | null =>
    value && !/\.pdf$/i.test(String(value)) ? 'Please choose a PDF file.' : null

const preventMissedFileDrop = (event: DragEvent) => {
    const overFileInput = event.target instanceof HTMLInputElement && event.target.type === 'file'
    if (!overFileInput && event.dataTransfer?.types.includes('Files')) event.preventDefault()
}

const FileField = ({ label, description, name, required }: ControlProps) => {
    const [fileName, setFileName] = useState<string>()
    const [dragging, setDragging] = useState(false)

    useEffect(() => {
        document.addEventListener('dragover', preventMissedFileDrop)
        document.addEventListener('drop', preventMissedFileDrop)
        return () => {
            document.removeEventListener('dragover', preventMissedFileDrop)
            document.removeEventListener('drop', preventMissedFileDrop)
        }
    }, [])

    return (
        <Field
            label={label}
            description={description}
            name={name}
            validate={requirePdf}
            validationMode="onChange"
            className="min-w-0"
        >
            <div
                className={`${fieldGroupSurface(
                    'inset'
                )} relative flex h-20 items-center justify-center gap-2 border-dashed px-4 text-sm has-[[data-invalid]]:border-red dark:has-[[data-invalid]]:border-yellow ${
                    dragging ? '!border-solid !border-[rgb(var(--text-primary)/0.6)]' : ''
                }`}
            >
                <IconUpload className="size-5 shrink-0 text-secondary" />
                <span className="min-w-0 truncate">
                    {fileName ?? (
                        <>
                            <span className="font-semibold underline">Choose a PDF</span> or drag it here
                        </>
                    )}
                </span>
                {fileName && <span className="shrink-0 font-semibold underline">Replace</span>}
                <Field.Control
                    type="file"
                    accept="application/pdf,.pdf"
                    required={required}
                    className="absolute inset-0 !size-full cursor-pointer opacity-0"
                    onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name)}
                    onDragEnter={() => setDragging(true)}
                    onDragLeave={() => setDragging(false)}
                    onDrop={() => setDragging(false)}
                />
            </div>
        </Field>
    )
}

export default function ApplicationField({
    field,
    isRequired,
    descriptionPlain,
    draftAnswer,
    onAnswer,
}: ApplicationFieldProps): JSX.Element | null {
    const title = field.title.trim()
    const placeholder = title.length > MAX_PLACEHOLDER_LENGTH ? 'Your answer' : title
    const props: ControlProps = {
        label: (
            <>
                {title}
                {isRequired && (
                    <span aria-hidden className="ml-0.5 text-red dark:text-yellow">
                        *
                    </span>
                )}
            </>
        ),
        description: descriptionPlain?.trim() || undefined,
        name: field.path,
        required: isRequired,
        defaultValue: draftAnswer,
        onValueChange: (value) => onAnswer(value ?? ''),
    }

    switch (field.type.toLowerCase()) {
        case 'string':
            return <Input {...props} placeholder={placeholder} />
        case 'email': {
            const { label, description, name, ...control } = props
            return (
                <Field.Root name={name}>
                    <Field.Label>{label}</Field.Label>
                    <Field.Control type="email" placeholder={placeholder} {...control} />
                    {description && <Field.Description>{description}</Field.Description>}
                    <Field.Error match="valueMissing" />
                    <Field.Error match="typeMismatch">Please enter a valid email address.</Field.Error>
                </Field.Root>
            )
        }
        case 'url':
            return <Input {...props} type="url" placeholder="https://" />
        case 'longtext':
            return <Textarea {...props} placeholder={placeholder} autoExpand className="min-h-28" />
        case 'file':
            return <FileField {...props} />
        case 'boolean':
            return (
                <RadioGroup
                    {...props}
                    options={[
                        { value: 'true', label: 'Yes' },
                        { value: 'false', label: 'No' },
                    ]}
                />
            )
        case 'valueselect': {
            const options = field.selectableValues ?? []
            const defaultValue = options.find(({ value }) => value === draftAnswer)?.value
            return options.length <= MAX_RADIO_OPTIONS ? (
                <RadioGroup {...props} defaultValue={defaultValue} options={options} />
            ) : (
                <Select {...props} defaultValue={defaultValue} options={options} placeholder="Select an option" />
            )
        }
        default:
            return null
    }
}
