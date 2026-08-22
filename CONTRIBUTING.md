# Guia de contribuição

## Antes de enviar uma alteração

Execute as validações nos dois projetos:

```bash
cd backend && npm run quality
cd ../frontend && npm run quality
```

Novas regras de negócio devem ter testes automatizados. Componentes de página devem coordenar dados e navegação; apresentação reutilizável fica em `components/` ou em uma pasta específica da funcionalidade.

## Commits

O projeto adota Conventional Commits, em português, com mensagens curtas no imperativo:

```text
feat(eventos): adiciona filtro por cidade
fix(pagamento): devolve estoque após recusa
refactor(ingressos): extrai cartão compartilhável
test(portaria): cobre validação duplicada
docs: atualiza configuração local
```

Evite misturar refatoração, funcionalidade e formatação no mesmo commit.
