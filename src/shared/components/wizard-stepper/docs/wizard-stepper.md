# WizardStepper

O indicador dos passos de um assistente em diálogo: o passo atual em destaque, os
já feitos com o visto e os seguintes apagados, ligados por um traço.

```tsx
<WizardStepper
  ariaLabel={t('steps.label')}
  current={step}
  steps={STEPS.map((key) => ({ key, label: t(`steps.${key}`) }))}
/>
```

- Os rótulos chegam traduzidos, e a ordem é a da lista.
- O passo atual leva `aria-current="step"`.
- Usam: a redistribuição de leads da Equipe e a movimentação de leads em lote do
  Pipeline.
