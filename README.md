# Convite interativo — Nayara | Premium Invites

Base WhatsApp v1.8.3 adaptada para as artes recebidas, com o JavaScript do motor em `motor.js`. Não usa lista Supabase.

## Publicação
1. Extraia o ZIP. Envie **todos** os arquivos e a pasta `assets/` diretamente à raiz do repositório `convite-interativo-nayara` (não crie uma pasta externa envolvendo os arquivos).
2. No GitHub, Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/(root)` → Save.
3. Use o endereço público informado pelo GitHub Pages. O Jekyll calcula automaticamente as URLs absolutas das metatags de compartilhamento. Não adicione `.nojekyll`.
4. Teste a abertura, vídeo, música, todas as páginas, retorno do WhatsApp e preview na URL publicada, inclusive em iPhone/Safari. O site e os arquivos de configuração serão públicos.

## Localização pendente
Em `config.js`, substitua somente:

```js
  mapa: "",
```

por:

```js
  mapa: "COLE_AQUI_O_LINK_REAL_DO_GOOGLE_MAPS",
```

Faça commit da alteração. Enquanto estiver vazio, a página de localização abre normalmente e o botão “Abrir no mapa” exibe “A localização será disponibilizada em breve.” Não foi inventado um endereço.

## Dados e ressalvas para aprovação antes de divulgar
- As artes mais recentes (principal e preview) mostram **15 anos, 16/01/2027 às 19h30**. O formulário inicial trazia 14/01/2027 e não informava idade. A configuração acompanha as artes recebidas, sem editar as imagens. Confirme a data com a cliente.
- A página de presentes mostra calçados número **36** e pijamas M; o formulário inicial informava calçados **37** e não incluía pijamas. Valide com a cliente ou substitua a arte por uma versão corrigida. Se mudar a posição do botão Voltar, ajuste o hotspot.
- A cidade/fuso do local ainda não foi confirmado. `dataEvento` usa data/hora local sem offset; contador desativado. Se ativar contador, confirme o fuso e informe offset ISO.
- O vídeo fornecido em HEVC foi convertido para H.264 + AAC, 1080×1920, faststart. Sua faixa de áudio é silenciosa; a música MP3 enviada está ativa, com volume configurado em 50%. A carta já contém “Toque para abrir”, logo não se desenha texto duplicado.
- RSVP: dois botões de WhatsApp com mensagens distintas. As mensagens são preparadas, não enviadas automaticamente. Álbum, Pix e contador desativados.

## Hotspots
Há 16 áreas ativas medidas sobre as artes, incluindo fechamento visível do modal Info. As áreas sobre botões desenhados são invisíveis. O modo `?editor=1` permite selecionar telas, mover/redimensionar e exportar `config.js`. Não compartilhe o link do editor com convidados.

## Verificações locais
- Oito WebP conferidos: sete 1080×1920 e um Info 1080×1440. Preview convertido em JPEG 1200×630; MP3 original e MP4 convertido verificados com ffprobe.
- Sintaxe JS validada com Node. As 16 áreas foram verificadas em Chromium isolado em 390×844 e 1366×768, sem interseções e com proporções corretas.
- Em cópia de teste isolada em tamanho de celular, verificaram-se reprodução do vídeo, transição final, controle de música, páginas/retornos, URLs de WhatsApp capturadas sem envio, aviso de mapa pendente e exportação de configuração do editor.
- O ambiente bloqueou navegação direta por URL local; não se testou o retorno real de um aplicativo externo nem a publicação do Jekyll. Preview social, links reais após preenchimento e comportamento em iPhone devem ser conferidos na URL pública.
