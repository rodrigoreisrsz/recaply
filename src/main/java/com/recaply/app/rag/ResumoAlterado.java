package com.recaply.app.rag;

// publicado sempre que o texto ou as anotações de um resumo mudam (inclusive quando é apagado)
public record ResumoAlterado(Long userId, Integer resumoId) {
}
