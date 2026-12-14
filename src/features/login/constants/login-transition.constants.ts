/*
  Tempo da transição entre o login e a área de quem entra.
*/

/**
 * Quanto a tela de login leva para se dissolver antes de a rota trocar. É a
 * duração da opacidade na `PublicPageShell`: esperar mais deixaria a tela
 * vazia parada, e menos cortaria a tela ainda visível.
 */
export const LOGIN_EXIT_MS = 360
