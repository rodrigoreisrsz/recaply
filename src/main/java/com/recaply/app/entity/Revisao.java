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
@Table(name = "revisoes")

public class Revisao {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer revisaoId;
    private Date dataRevisao;
    @Column(nullable = false, length = 600)
    private String anotacao;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resumo_id")
    private Resumo resumoId;




}
