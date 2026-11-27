# Verificação da prévia integrada

- O build estático gerou a página principal e a política de privacidade. Astro Check passou sem erros, avisos ou sugestões.
- No Chromium, a página abriu sem rolagem lateral em 320, 360, 390, 768, 1366, 1440 e 1920 px. O botão principal ficou na primeira tela de 360 × 740 px.
- O cabeçalho, o monograma e as fontes locais permanecem na prévia. O retrato do Dia do Médico mede 487 × 537 px e seu enquadramento mantém o rosto e o agendamento visíveis na primeira tela.
- O Playwright verificou o menu e o retorno de foco, a seleção de fases pelo teclado, as mensagens de agendamento, o FAQ, o Google, a barra móvel e a política de privacidade.
- A rotação de fases e do Instagram foi testada com avanço do relógio. As escolhas manuais, os controles de pausa, a estrela da avaliação e o desenho da linha do tempo durante a rolagem foram verificados. As duas artes e links do Instagram continuam disponíveis sem JavaScript.
- O axe não apontou violações automáticas WCAG 2.0 e 2.1 A/AA na home e na política de privacidade em 390 px.
- A simulação em 390 px com CPU 4× mais lenta e latência de 150 ms registrou LCP de 2,02 s e CLS de 0,0010.
- O build pode ser testado com o prefixo do repositório no GitHub Pages. Os caminhos do retrato, das capas e da política de privacidade incluem esse prefixo.
- As capturas de página inteira, a captura da trajetória e as gravações em 390 e 1440 px ficam em `screenshots`.

O README reúne as fontes das imagens e as confirmações para publicação. As medições são locais.
