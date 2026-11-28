# Documentação de Detalhes Barbearia

A documentação Markdown própria usa somente três formatos: AGENTS, INDEX e
README. Cada documento tem uma responsabilidade; descrições antigas são
substituídas no lugar. O código confirma o comportamento descrito.

## Comece por aqui

1. [AGENTS.md](../AGENTS.md): como localizar, implementar, verificar e manter a
   documentação sincronizada.
2. [Mapa de funcionalidades](modules/INDEX.md): áreas, entrada frontend, entrada
   backend e README dono.
3. [README do projeto](../README.md): produto, stack, estrutura, como rodar,
   como verificar e limites.
4. README do domínio: contexto, contratos, consumidores e limites. Leia antes de
   alterar aquela área.

## READMEs por fronteira

| Fronteira | README dono |
|---|---|
| Backend: HTTP, auth, dinheiro, reserva | [server/README.md](../server/README.md) |
| Acesso a dados: Supabase e `db.json` | [server/repositories/README.md](../server/repositories/README.md) |
| UI do painel da barbearia | [src/features/admin/README.md](../src/features/admin/README.md) |
| UI da landing pública | [src/features/visitor/README.md](../src/features/visitor/README.md) |
| UI do wizard de reserva | [src/features/booking/README.md](../src/features/booking/README.md) |
| UI da área do cliente | [src/features/client/README.md](../src/features/client/README.md) |
| UI de autenticação | [src/features/auth/README.md](../src/features/auth/README.md) |

## Alcance

O índice cobre as funcionalidades ativas e aponta para quem é dono de cada
regra. Não é uma lista de arquivos nem substitui o README do domínio.

Não há árvore de arquivos gerada. Os caminhos reais vivem no
[mapa de funcionalidades](modules/INDEX.md), nos READMEs acima e no próprio
repositório. Para infraestrutura e operação, a fonte é o
[README do projeto](../README.md).
