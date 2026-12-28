package com.recaply.app.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.Getter;
import lombok.NoArgsConstructor;

// um "commit" do quadro de contribuições. Não aponta para o resumo de propósito:
// apagar um resumo não apaga o que o usuário já estudou
@Entity
@Table(name = "atividades")
@Getter
@NoArgsConstructor
public class Atividade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long atividadeId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoAtividade tipo;

    @Column(nullable = false)
    private LocalDate data;

    public Atividade(User user, TipoAtividade tipo, LocalDate data) {
        this.user = user;
        this.tipo = tipo;
        this.data = data;
    }
}
