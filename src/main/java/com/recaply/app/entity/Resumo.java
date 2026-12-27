package com.recaply.app.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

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
    @Column(nullable = false, unique = true, length = 100)
    private String title;
    @Column(nullable = false, length = 600)
    private String conteudo;
    private Date dataDeCriacao;
    private Date intervalo;
    private Integer totalDeRevisoes;



}
