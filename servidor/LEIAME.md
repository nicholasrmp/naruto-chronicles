# Servidor do Naruto Chronicles na Cloudflare (Worker único)

Um Worker só, `naruto-chronicles`, entrega **o site** (arquivos estáticos), as **salas do multiplayer** (`/salas/...`) e as
**contas com e-mail e senha** (`/api/conta/...`). Mesmo endereço para tudo: sem CORS, e o cookie de login funciona.

| Arquivo | O que é |
|---|---|
| `index.js` | roteador: `/salas/*` e `/api/*` vão para o código, o resto sai direto dos arquivos |
| `salas.js` | salas do multiplayer (Durable Object `Sala`, um por código) |
| `contas.js` | criar conta, entrar, sair, apagar, ler e gravar o progresso (D1) |
| `limites.js` | Durable Object `Limitador`: tentativas por IP (em memória) |
| `migracoes/0001_contas.sql` | tabelas `usuarios`, `sessoes`, `progressos` |
| `../tools/publicar/wrangler.jsonc` | configuração do Worker (bindings, banco, variáveis) |
| `../tools/publicar/montar_site.py` | monta `_site/` com o que o jogo carrega |
| `../tools/testes/contas_api.mjs` | teste da API de contas |

## Como as contas funcionam

- **Senha:** nunca guardada. Fica um resumo PBKDF2-SHA256 com sal por conta e uma pimenta (segredo `PIMENTA`, fora dos arquivos).
  O número de iterações (`ITERACOES`, hoje 50.000) fica em cada conta e sobe sozinho no próximo login se o valor mudar.
- **Login:** cookie `HttpOnly`, `SameSite=Strict`, 30 dias; no banco só o SHA-256 do token. Pedidos que mudam algo exigem o
  cabeçalho `X-NC` e `Origin` do próprio site.
- **Tentativas:** 10 logins por 15 min e 5 contas por hora por IP; por conta, 5 erros seguidos travam 1 min, 10 travam 5 min, 15 ou mais 15 min.
- **Dados guardados:** e-mail (minúsculas), o resumo da senha e o save do jogo sem as opções do aparelho (cerca de 1,5 KB).
  Apagar a conta (tela CONTA, pede a senha) remove tudo.
- **Progresso:** o jogo envia no máximo uma vez a cada 30 s (o servidor recusa menos de 10 s). Cada gravação carrega a revisão
  que o navegador viu; se a conta tem uma mais nova, volta 409 e o jogador escolhe qual manter (`src/meta/Conta.js`).
- **Sem recuperação de senha nem confirmação de e-mail** (decisão do usuário, 18/12): exigem um serviço de envio de e-mail.
- **Sem servidor de contas** (jogo no PC com `tools/servidor_dev.py`): o menu não mostra CONTA e o save local segue como sempre.

## No PC (nada vai para a internet)

```powershell
python tools/publicar/montar_site.py --local
```

```powershell
npx wrangler d1 migrations apply nc-contas -c tools/publicar/wrangler.jsonc --local
```

Crie `tools/publicar/.dev.vars` (o git ignora) com uma linha `PIMENTA=<qualquer texto longo e aleatório>`. Depois:

```powershell
npx wrangler dev -c tools/publicar/wrangler.jsonc --local --port 8788
```

```powershell
node tools/testes/contas_api.mjs http://localhost:8788
```

Abra http://localhost:8788 para jogar com as contas ligadas. Depois de mudar arquivos do jogo, rode `montar_site.py --local` de novo.

## Publicar (só com o OK do usuário)

1. Os arquivos precisam estar **registrados no git** (`montar_site.py` sem `--local` só leva o que o git conhece).
2. Criar o banco e **colar o `database_id`** que ele mostrar em `tools/publicar/wrangler.jsonc` (o id não é segredo):

   ```powershell
   npx wrangler d1 create nc-contas
   ```

3. Criar as tabelas no banco de verdade:

   ```powershell
   npx wrangler d1 migrations apply nc-contas -c tools/publicar/wrangler.jsonc --remote
   ```

4. Criar o segredo (o `wrangler` pergunta o valor; use um texto longo e aleatório que só existe lá):

   ```powershell
   npx wrangler secret put PIMENTA -c tools/publicar/wrangler.jsonc
   ```

   **Guarde esse valor num cofre de senhas:** se ele se perder, ninguém mais consegue entrar nas contas existentes.
5. Montar o site e ensaiar:

   ```powershell
   python tools/publicar/montar_site.py
   ```

   ```powershell
   npx wrangler deploy -c tools/publicar/wrangler.jsonc --dry-run
   ```

6. Publicar e conferir:

   ```powershell
   npx wrangler deploy -c tools/publicar/wrangler.jsonc
   ```

   ```powershell
   node tools/testes/contas_api.mjs https://naruto-chronicles.sdz-games.workers.dev --remoto
   ```

7. **Medir o custo da senha:** o plano gratuito dá 10 ms de CPU por pedido. Se criar conta ou entrar der erro 1102 (ou 500),
   baixe `ITERACOES` em `wrangler.jsonc` (por exemplo para 30000) e publique de novo, ou passe ao plano pago do Workers.
8. Depois de tudo funcionando: o Worker antigo **`nc-salas`** não é mais usado (as salas passaram para o Worker único e o
   `rede_publicado.json` aponta para o site). Pode apagar com `npx wrangler delete --name nc-salas` ou no painel da Cloudflare.

## Limites conhecidos

- Algumas redes bloqueiam a ligação direta das salas; seria preciso um servidor de repasse (TURN), não configurado nem orçado.
- O servidor de salas não tem senha: quem souber o código de 4 letras entra, enquanto houver vaga.
- O progresso é do jogador: o servidor confere só o formato e o tamanho, não impede um save adulterado (o jogo é de um jogador só).
- A trava por conta pode ser usada para atrapalhar quem não é o dono (errar a senha de propósito trava por até 15 min).
- A contagem por IP vive na memória do Durable Object: se ele for reciclado, recomeça (o bloqueio por conta continua).
