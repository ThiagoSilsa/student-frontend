# Produto — Regras de Negócio: Pomodoro e Botão Flutuante

Decisões de arquitetura: [ADR 0003](../arquitetura/adr/0003-ferramentas-de-estudo-no-botao-flutuante-com-estado-no-navegador.md) e adendos.

## 1. Objetivo

Definir o botão flutuante da área do aluno, o menu de ferramentas que ele abre e o Pomodoro, a primeira ferramenta: etapas, controles, avisos, ajuste dos tempos e o que acontece ao trocar de página ou recarregar.

## 2. Botão flutuante

### 2.1. Onde aparece

O botão fica no canto inferior direito de todas as páginas da área do aluno, por cima do conteúdo. Não aparece no login, na escolha de cursos nem no backoffice. No celular, fica acima da barra inferior do navegador.

### 2.2. Menu de ferramentas

Clicar no botão abre um painel com o menu de ferramentas de estudo. Escolher uma ferramenta mostra a ferramenta no mesmo painel, com o botão de voltar ao menu. O painel reabre na última ferramenta aberta. Clicar de novo no botão, apertar Esc ou no botão de fechar fecha o painel; a ferramenta continua funcionando fechada.

### 2.3. Contador no botão

Com o Pomodoro em andamento ou pausado, o botão mostra o tempo que falta da etapa (`mm:ss`) e a cor da etapa: a cor principal no foco e verde nas pausas. Parado no tempo cheio, o botão volta ao ícone de ferramentas.

## 3. Pomodoro

### 3.1. Etapas

O Pomodoro alterna **foco** e **pausa**. Depois de cada foco concluído vem uma pausa: a **pausa longa** a cada 4 focos concluídos, a **pausa curta** nos outros. Depois de uma pausa vem um foco. Os tempos padrão são 25 minutos de foco, 5 de pausa curta e 15 de pausa longa. O painel mostra em que foco do ciclo o aluno está ("Foco 2 de 4").

### 3.2. Controles

- **Iniciar** começa a etapa mostrada; **Pausar** congela o tempo; **Continuar** retoma de onde parou.
- **Reiniciar** volta a etapa ao tempo cheio, parada.
- **Pular** encerra a etapa sem concluí-la e passa para a seguinte, parada. Pular um foco não conta como foco concluído.
- O aluno pode escolher a etapa pelas abas (Foco, Pausa curta, Pausa longa). Trocar de aba para o tempo e mostra a etapa escolhida no tempo cheio; a contagem de focos do ciclo não muda.

### 3.3. Fim de uma etapa

Quando o tempo chega a zero, o Pomodoro toca um aviso sonoro, mostra um aviso na tela e, se o navegador permitir, uma notificação do sistema. Ele passa para a etapa seguinte **parada (premissa)**: o aluno decide quando começar. Se a etapa terminou com o app fechado, ao voltar o Pomodoro já está na etapa seguinte, sem som.

### 3.4. Ajuste dos tempos

Na engrenagem do Pomodoro o aluno ajusta o foco (de 1 a 90 minutos), a pausa curta (de 1 a 30), a pausa longa (de 1 a 60), quantos focos até a pausa longa (de 2 a 8) e liga ou desliga o som. "Restaurar padrão" volta aos valores da §3.1. Um tempo novo vale na hora para a etapa parada no tempo cheio; a etapa em andamento ou pausada termina com o tempo com que começou.

### 3.5. Trocar de página e recarregar

O tempo conta pelo relógio, e não pela página aberta: o Pomodoro continua ao trocar de página, ao recarregar e com a aba em segundo plano. Duas abas abertas mostram o mesmo Pomodoro.

### 3.6. Notificação do navegador

Na primeira vez em que o aluno inicia um foco, o app pede permissão para notificar. Se o aluno negar, ou se o navegador não tiver notificação, o Pomodoro avisa só com o som e o aviso na tela.

### 3.7. De quem é o Pomodoro

O Pomodoro e os tempos ajustados são do aluno, neste navegador, e não dependem do curso. Sair da conta guarda o Pomodoro dessa conta; outro aluno no mesmo navegador tem o próprio.

## 4. Referências

- [ADR 0003](../arquitetura/adr/0003-ferramentas-de-estudo-no-botao-flutuante-com-estado-no-navegador.md).
- `plano/PRODUTO.md`, seções 4 (Botão flutuante) e 7 (Pomodoro).
- `crm-frontend/src/features/internal-chat/components/internal-chat-floating.tsx`: o botão flutuante do CRM, que este reproduz.
