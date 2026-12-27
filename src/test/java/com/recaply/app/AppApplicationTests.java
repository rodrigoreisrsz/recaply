package com.recaply.app;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "api.security.token.secret=chave-usada-somente-nos-testes-123456") // chave só para teste
class AppApplicationTests {

	@Test
	void contextLoads() {
	}

}
