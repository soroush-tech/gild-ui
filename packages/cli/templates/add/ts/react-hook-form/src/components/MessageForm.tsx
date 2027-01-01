// @if next
'use client'

// @endif
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@gild-ui/react/Button'
import { Flex } from '@gild-ui/react/Flex'
import { TextInput } from '@gild-ui/react/TextInput'
import { Typography } from '@gild-ui/react/Typography'

/** What the form takes, and what it says when a value will not do. */
const schema = z.object({
  name: z.string().trim().min(1, 'Your name, please.'),
  email: z.email('An email address, please.'),
})

type Values = z.infer<typeof schema>

/**
 * A form whose values React Hook Form holds and a Zod schema checks when it is sent; once they
 * pass, it shows them. Render it on a page, then send the values to your API.
 */
export function MessageForm() {
  const [sent, setSent] = useState<Values | null>(null)
  const { control, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '' },
  })
  return (
    <Flex gap={2} alignItems="flex-start">
      <form noValidate onSubmit={handleSubmit(setSent)}>
        <Flex gap={2} alignItems="flex-start">
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <Flex gap={1}>
                <TextInput
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Name"
                  error={fieldState.invalid}
                  inputProps={{ 'aria-label': 'Name', autoComplete: 'name', onBlur: field.onBlur }}
                />
                <Typography variant="caption" color="error">
                  {fieldState.error?.message}
                </Typography>
              </Flex>
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Flex gap={1}>
                <TextInput
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  type="email"
                  placeholder="Email"
                  error={fieldState.invalid}
                  inputProps={{
                    'aria-label': 'Email',
                    autoComplete: 'email',
                    onBlur: field.onBlur,
                  }}
                />
                <Typography variant="caption" color="error">
                  {fieldState.error?.message}
                </Typography>
              </Flex>
            )}
          />
          <Button type="submit">Send</Button>
        </Flex>
      </form>
      {sent ? <Typography>Thanks, {sent.name}: the form was valid.</Typography> : null}
    </Flex>
  )
}
