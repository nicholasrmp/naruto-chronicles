# Salas pela internet

**Nada daqui foi publicado nem testado na Cloudflare.** A lógica foi testada só no Node, neste PC.
Publicar é decisão sua: cria uma conta e coloca no ar um endereço que qualquer pessoa pode chamar.

## O que precisa

1. **Uma conta na Cloudflare** (você cria; o plano gratuito basta para começar, conferir os limites atuais).
2. **O servidor de salas no ar.** Na pasta `servidor/`, num terminal:

   ```powershell
   npx wrangler login
   ```

   ```powershell
   npx wrangler deploy
   ```

   O `npx` baixa o `wrangler` na primeira vez. O `deploy` mostra o endereço, algo como
   `https://nc-salas.<sua-conta>.workers.dev`.
3. **Apontar o jogo para ele**, em `data/ui/rede.json`:

   ```json
   {
     "servidor": "https://nc-salas.<sua-conta>.workers.dev",
     "ice": [{ "urls": "stun:stun.cloudflare.com:3478" }]
   }
   ```

   O `ice` é o serviço que descobre o endereço público de cada jogador, para a ligação direta atravessar o roteador.
   Quem joga manda o próprio IP para ele.
4. **Publicar os arquivos do jogo** num site estático (etapa 5 do `docs/PLANO_ONLINE.md`). Enquanto isso não for
   feito, cada jogador precisa ter a mesma cópia do jogo rodando no próprio PC.

## Limites conhecidos

- Algumas redes bloqueiam a ligação direta. Para elas seria preciso um servidor de repasse (TURN), que não foi
  configurado nem orçado.
- O servidor de salas não tem senha: quem souber o código de 4 letras entra, enquanto houver vaga.
