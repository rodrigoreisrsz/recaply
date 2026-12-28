package com.recaply.app.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "resumos")
public class Resumo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer resumoId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 100)
    private String titulo;
    @Column(nullable = false, length = 600)
    private String conteudo;
    private LocalDate dataDeCriacao;
    private Integer intervaloEmDias;
    private Integer totalDeRevisoes;

    // data de revisão que já foi avisada por e-mail (evita repetir o aviso)
    private LocalDate notificadaPara;

    // apagar o resumo apaga as revisões dele
    @OneToMany(mappedBy = "resumo", cascade = CascadeType.REMOVE)
    private List<Revisao> revisoes = new ArrayList<>();

    // Sequência de revisões: nada disso vira coluna, é sempre calculado

    public int getRevisoesFeitas() {
        return revisoes.size();
    }

    public boolean isConcluido() {
        return getRevisoesFeitas() >= totalDeRevisoes;
    }

    // última revisão (ou a criação, se ainda não há nenhuma) + intervalo
    public LocalDate getProximaRevisao() {
        if (isConcluido()) {
            return null;
        }
        LocalDate base = revisoes.stream()
                .map(Revisao::getDataRevisao)
                .max(LocalDate::compareTo)
                .orElse(dataDeCriacao);
        return base.plusDays(intervaloEmDias);
    }

    public Situacao getSituacao() {
        LocalDate proxima = getProximaRevisao();
        if (proxima == null) {
            return Situacao.CONCLUIDA;
        }
        LocalDate hoje = LocalDate.now();
        if (proxima.isAfter(hoje)) {
            return Situacao.AGENDADA;
        }
        return proxima.isEqual(hoje) ? Situacao.PARA_HOJE : Situacao.ATRASADA;
    }



}
