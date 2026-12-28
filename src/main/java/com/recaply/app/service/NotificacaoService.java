package com.recaply.app.service;

import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.User;
import com.recaply.app.repository.ResumoRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class NotificacaoService {
    private static final Logger log = LoggerFactory.getLogger(NotificacaoService.class);

    private final ResumoRepository repository;
    private final JavaMailSender mailSender;
    private final String remetente;

    public NotificacaoService(ResumoRepository repository, JavaMailSender mailSender,
                              @Value("${spring.mail.username:}") String remetente) {
        this.repository = repository;
        this.mailSender = mailSender;
        this.remetente = remetente;
    }

    // o "despertador": por padrão, todo dia às 8h de São Paulo
    @Scheduled(cron = "${notificacao.cron}", zone = "America/Sao_Paulo")
    public void notificar() {
        if (remetente.isBlank()) {
            log.warn("Notificação desligada: defina MAIL_USERNAME e MAIL_PASSWORD no .env");
            return;
        }
        LocalDate hoje = LocalDate.now();
        Map<Long, List<Resumo>> porUsuario = repository.findAllByOrderByResumoIdAsc().stream()
                .filter(resumo -> precisaAvisar(resumo, hoje))
                .collect(Collectors.groupingBy(resumo -> resumo.getUser().getUserId()));

        porUsuario.values().forEach(this::enviar);
    }

    // chegou o dia (ou passou, se a aplicação estava desligada) e essa data ainda não foi avisada
    private boolean precisaAvisar(Resumo resumo, LocalDate hoje) {
        LocalDate proxima = resumo.getProximaRevisao();
        return proxima != null && !proxima.isAfter(hoje) && !proxima.equals(resumo.getNotificadaPara());
    }

    private void enviar(List<Resumo> resumos) {
        User user = resumos.get(0).getUser();
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(remetente);
        mensagem.setTo(user.getEmail());
        mensagem.setSubject("Recaply: hora de revisar");
        mensagem.setText("Olá, " + user.getName() + "!\n\nResumos para revisar:\n"
                + resumos.stream().map(r -> "- " + r.getTitulo()).collect(Collectors.joining("\n")));
        try {
            mailSender.send(mensagem);
        } catch (MailException e) {
            // não marca como avisado: tenta de novo na próxima execução
            log.error("Falha ao enviar e-mail para o usuário {}: {}", user.getUserId(), e.getMessage());
            return;
        }
        resumos.forEach(resumo -> resumo.setNotificadaPara(resumo.getProximaRevisao()));
        repository.saveAll(resumos);
    }
}
