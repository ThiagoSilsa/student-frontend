# Formulários

Todo formulário deve utilizar:

- React Hook Form
- Zod
- Devem estar separados em componentes;

Validações com zod;

Validações não devem ficar espalhadas pelos componentes.

Exemplo:

```ts

/**
 * Formulario de criacao/edicao de item de interesse.
 * Usa react-hook-form com resolver Zod para validacao.
 *
 * @param props - Propriedades do formulario.
 */
export function InterestItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel,
}: InterestItemFormProps) {
  const { t } = useTranslation('interestItemsManagement')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<InterestItemFormValues>({
    resolver: zodResolver(interestItemFormSchema)
    defaultValues,
  })

  // Reaplica os valores iniciais quando o dialog abre com dados diferentes
  useEffect(() => {
    reset(defaultValues)
  }, [defaultValues, reset])

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Nome */}
      <div className="space-y-2">
        <Label htmlFor="item-name">{t('form.name.label')}</Label>
        <Input id="item-name" {...register('name')} aria-invalid={!!errors.name} />
        {errors.name?.message ? (
          <p className="text-destructive text-xs">{t(errors.name.message)}</p>
        ) : null}
      </div>
  ...

```
