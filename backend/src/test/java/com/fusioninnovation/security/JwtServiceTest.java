package com.fusioninnovation.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;
import static org.assertj.core.api.Assertions.*;

class JwtServiceTest {
    private static final String SECRET = "test-only-secret-012345678901234567890123456789";
    private final JwtService jwt = new JwtService(SECRET);

    @Test void generatedTokenHasSubjectAndThirtyMinuteLifetime() {
        String token = jwt.create("admin");
        var claims = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
            .build().parseSignedClaims(token).getPayload();
        assertThat(jwt.verify(token)).isEqualTo("admin");
        assertThat(claims.getExpiration().getTime() - claims.getIssuedAt().getTime()).isEqualTo(1_800_000L);
        assertThat(claims.getIssuedAt()).isBeforeOrEqualTo(new Date());
        assertThat(claims.getExpiration()).isAfter(new Date());
    }

    @ParameterizedTest @NullAndEmptySource @ValueSource(strings = {"short", "1234567890123456789012345678901"})
    void refusesMissingOrShortSecret(String secret) {
        assertThatIllegalStateException().isThrownBy(() -> new JwtService(secret));
    }

    @ParameterizedTest @NullAndEmptySource @ValueSource(strings = {"garbage", "a.b.c"})
    void rejectsMalformedToken(String token) { assertThat(jwt.verify(token)).isNull(); }

    @Test void rejectsExpiredTokenWithoutSleeping() {
        String expired = Jwts.builder().subject("admin").expiration(new Date(System.currentTimeMillis() - 60_000))
            .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8))).compact();
        assertThat(jwt.verify(expired)).isNull();
    }

    @Test void rejectsWrongSigningKeyAndTamperedPayload() {
        assertThat(jwt.verify(new JwtService("other-test-secret-01234567890123456789").create("admin"))).isNull();
        String[] parts = jwt.create("admin").split("\\.");
        String payload = java.util.Base64.getUrlEncoder().withoutPadding()
            .encodeToString("{\"sub\":\"attacker\"}".getBytes(StandardCharsets.UTF_8));
        assertThat(jwt.verify(parts[0] + "." + payload + "." + parts[2])).isNull();
    }
}
