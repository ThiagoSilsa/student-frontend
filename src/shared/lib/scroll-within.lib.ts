/**
 * Se algum elemento entre `target` e `boundary` ainda rola na direção do gesto.
 *
 * Serve ao conteúdo desenhado fora de um modal, como o popover. O modal trava a
 * rolagem cancelando a roda e o toque de tudo o que não é dele, e o conteúdo só
 * deve escapar da trava quando o gesto vai de fato rolar algo dentro dele. Na
 * ponta da lista, ou sobre o que não rola, a trava continua valendo, e a tela
 * de trás não rola nem balança.
 *
 * Só conta o que está dentro de `boundary` no DOM: um `Select` aberto dentro do
 * popover é desenhado em outro lugar do `body`, e a trava dele é quem responde
 * pelo gesto.
 *
 * @param target Onde o gesto começou.
 * @param boundary Até onde procurar, inclusive.
 * @param deltaY Quanto o gesto quer rolar: positivo desce, negativo sobe.
 * @returns `true` se algum elemento no caminho ainda tem para onde rolar.
 */
export function canScrollWithin(
  target: EventTarget | null,
  boundary: Element,
  deltaY: number,
): boolean {
  if (deltaY === 0) return false

  let node = target instanceof Element && boundary.contains(target) ? target : null

  while (node) {
    const { overflowY } = getComputedStyle(node)

    if (overflowY === 'auto' || overflowY === 'scroll') {
      // `ceil` porque o `scrollTop` é fracionário com zoom, e a lista no fim
      // pareceria ter um resto de pixel para rolar.
      if (deltaY > 0 && Math.ceil(node.scrollTop + node.clientHeight) < node.scrollHeight) {
        return true
      }
      if (deltaY < 0 && node.scrollTop > 0) return true
    }

    if (node === boundary) break

    node = node.parentElement
  }

  return false
}
