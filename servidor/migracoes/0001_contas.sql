-- Contas do Naruto Chronicles (D1). Só o mínimo: e-mail, um resumo da senha e o progresso.
-- Aplicar:  npx wrangler d1 migrations apply nc-contas -c tools/publicar/wrangler.jsonc [--local | --remote]

CREATE TABLE usuarios (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE,        -- minúsculas, sem espaços
  sal           TEXT    NOT NULL,               -- 16 bytes aleatórios (base64), um por conta
  hash          TEXT    NOT NULL,               -- PBKDF2-SHA256 da senha (com a pimenta), base64
  iteracoes     INTEGER NOT NULL,               -- guardadas por conta: dá para subir o custo depois
  falhas        INTEGER NOT NULL DEFAULT 0,     -- senhas erradas seguidas
  bloqueado_ate INTEGER NOT NULL DEFAULT 0,     -- ms desde 1970; antes disso nem tenta a senha
  criado_em     INTEGER NOT NULL
);

CREATE TABLE sessoes (
  token_hash TEXT    PRIMARY KEY,               -- SHA-256 do token do cookie (o token em si nunca é guardado)
  usuario_id INTEGER NOT NULL,
  expira_em  INTEGER NOT NULL
);
CREATE INDEX sessoes_usuario ON sessoes (usuario_id);

CREATE TABLE progressos (
  usuario_id    INTEGER PRIMARY KEY,
  json          TEXT    NOT NULL,               -- o save do jogo, sem as opções deste aparelho
  revisao       INTEGER NOT NULL DEFAULT 1,     -- sobe a cada gravação; evita sobrescrever um progresso mais novo
  atualizado_em INTEGER NOT NULL
);
