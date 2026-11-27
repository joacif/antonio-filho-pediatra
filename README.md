# Dr. Antônio Filho — pediatra

Prévia local em Astro e TypeScript. A página principal tem faixa de proposta e bloqueio de indexação. A segunda rota contém a política de privacidade da prévia.

A prévia pública é publicada pelo workflow `.github/workflows/pages.yml` a cada envio para `main`. O workflow configura o prefixo de navegação e mídia com os dados do GitHub Pages. [Abrir prévia pública](https://joacif.github.io/antonio-filho-pediatra/)

## Rodar e revisar

- Use Node.js 22.19 ou mais recente.
- Instale com `npm ci` e rode `npm run dev`.
- `npm run check` verifica tipos. `npm run build` gera o site estático em `dist`.
- Rode `npm run preview -- --host 127.0.0.1 --port 4387` e, com o Chrome instalado, `node scripts/verify.cjs` para gerar capturas e rodar os testes locais.
- Para registrar movimento, instale o FFmpeg com `npx playwright install ffmpeg` e acrescente `--motion` ao comando do script.

## Editar a página

- Contatos, identificação profissional e a nota histórica ficam em `src/config/site.ts`. Mensagens de agendamento ficam em `src/config/whatsapp.ts`.
- Textos dos atendimentos por fase e perguntas ficam em `src/config/content.ts`. As perguntas são montadas em `src/components/Questions.astro`, e a página fica em `src/pages/index.astro`.
- As fontes ficam em `src/styles/tokens.css` e a estrutura base em `src/styles/site.css`. Os ajustes de marca, a abertura e as cenas ficam em `src/styles/editorial.css`. O acordeão usa `src/styles/questions.css`.
- O comando Pausar animações fica no rodapé e vale durante a sessão. O atendimento alterna entre fases a cada 6,5 s e a seleção manual pausa a alternância. A vitrine do Instagram alterna os destaques a cada 7,5 s. As duas interações seguem a preferência de movimento reduzido do sistema e têm controles próprios.
- A abertura usa `public/img/antonio-filho-retrato-dia-medico.webp`, um recorte transparente de 487 × 537 px da arte do Dia do Médico enviada para a proposta. O recorte preserva os pixels do rosto e usa nitidez leve. O retrato anterior fica disponível como alternativa local.
- O cabeçalho creme exibe o monograma de `public/img/antonio-filho-simbolo.webp`. O rodapé usa a assinatura completa em `public/img/antonio-filho-marca.webp`. Verde-lima e turquesa orientam os acentos, e Outfit e Newsreader aproximam a composição do contraste tipográfico das peças. [Publicação com a identidade visual](https://www.instagram.com/p/DUWlTixElbT/?img_index=1)
- Os marcos da formação ficam em `src/config/content.ts`, o traçado animado em `src/styles/editorial.css` e o progresso por rolagem em `src/interactions.ts`.
- A vitrine usa a capa original do post de diagnóstico precoce e um recorte da arte sobre mamadeira. As artes e links são definidos em `src/components/Instagram.astro`, com estilos em `src/styles/instagram.css`. [Diagnóstico precoce](https://www.instagram.com/p/DUWlTixElbT/?img_index=1) · [Mamadeira](https://www.instagram.com/p/DWPc3jsksAh/?img_index=1)
- A nota da seção de avaliações é a referência registrada para a proposta. O link abre as avaliações diretamente no Google.

## Confirmar antes da versão oficial

- Número da sala, endereço atual e horário do consultório. O [CNES](https://cnes2.datasus.gov.br/Mod_Ambulatorial.asp?VCo_Unidade=2606009103996) ainda indica outro endereço. Confirmar a unidade e eventual atendimento em Águas Belas.
- Título acadêmico na UPE, idade limite, convênios, divulgação do valor, prazo e condições do retorno, retorno já agendado, consulta com hora marcada e se as orientações aos pais estão descritas de acordo com a prática atual.
- Se o médico quer destacar neurodesenvolvimento, se os itens do consultório mostrados no briefing continuam disponíveis e se a fachada no Google é a atual.
- Confirmar a versão vetorial da marca, o manual de identidade e a autorização de uso da fotografia.
- Verificar a nota e o total de avaliações no Google.
- Confirmar responsável pelo digital, acesso ao domínio e Perfil da Empresa no Google. Rever identificação profissional. [Resolução CFM nº 2.336/2023](https://sistemas.cfm.org.br/normas/visualizar/resolucoes/BR/2023/2336)
