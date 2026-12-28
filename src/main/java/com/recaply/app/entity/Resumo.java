package com.recaply.app.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;
import java.util.Date;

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

    // apagar o resumo apaga as revisões dele
    @OneToMany(mappedBy = "resumo", cascade = CascadeType.REMOVE)
    private List<Revisao> revisoes;



}
