package com.fusioninnovation.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fusioninnovation.model.AdminUser;
import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.repo.AdminUserRepository;
import com.fusioninnovation.repo.EnquiryRepository;
import com.fusioninnovation.security.JwtService;
import com.fusioninnovation.security.SecurityConfig;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {EnquiryController.class, AuthController.class},
    properties = "spring.config.location=classpath:/application-test.yml")
@Import({SecurityConfig.class, JwtService.class, com.fusioninnovation.service.EnquiryWorkflowService.class})
class ApiWebMvcTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @Autowired PasswordEncoder encoder;
    @Autowired ApplicationContext context;
    @MockBean EnquiryRepository enquiries;
    @MockBean AdminUserRepository users;
    @MockBean com.fusioninnovation.repo.EnquiryWorkflowRepository workflows;
    @MockBean com.fusioninnovation.service.EnquiryNotifier notifier;
    private static final AtomicInteger CLIENTS = new AtomicInteger();
    private String ip;

    @BeforeEach void freshClient() {
        ip = "192.0.2." + CLIENTS.incrementAndGet();
        when(enquiries.save(any())).thenAnswer(call -> {
            Enquiry e = call.getArgument(0);
            org.springframework.test.util.ReflectionTestUtils.setField(e, "id", 1L);
            return e;
        });
        when(notifier.notify(any())).thenReturn(com.fusioninnovation.model.EnquiryWorkflow.NotificationStatus.DISABLED);
    }

    private MockHttpServletRequestBuilder submit(String path, Object body) throws Exception {
        return post(path).with(r -> { r.setRemoteAddr(ip); return r; })
            .contentType("application/json").content(json.writeValueAsString(body));
    }

    private static Map<String, String> validEnquiry() {
        return new java.util.HashMap<>(Map.of("name", " Alice ", "email", "Alice@EXAMPLE.com",
            "service", " Design ", "message", " Please contact me. "));
    }

    @Test void patchSecurityAndCors() throws Exception {
        mvc.perform(patch("/api/admin/enquiries/1").contentType("application/json").content("{}"))
            .andExpect(status().isForbidden());
        mvc.perform(patch("/api/admin/enquiries/1").with(user("reader").roles("USER"))
            .contentType("application/json").content("{}" )).andExpect(status().isForbidden());
        mvc.perform(options("/api/admin/enquiries/1").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "PATCH").header("Access-Control-Request-Headers", "Authorization"))
            .andExpect(status().isOk());
        verifyNoInteractions(enquiries, workflows);
    }

    @Test void patchLegacyRowAndClearFollowUp() throws Exception {
        Enquiry e = new Enquiry("Alice", "a@example.com", "Careers", "hello there");
        org.springframework.test.util.ReflectionTestUtils.setField(e, "id", 7L);
        when(enquiries.findById(7L)).thenReturn(Optional.of(e));
        mvc.perform(patch("/api/admin/enquiries/7").with(user("admin").roles("ADMIN"))
            .contentType("application/json").content("{\"status\":\"CONTACTED\",\"followUpAt\":\"2026-12-20T12:00:00Z\",\"notes\":\"Called\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.kind").value("CAREERS"))
            .andExpect(jsonPath("$.status").value("CONTACTED"))
            .andExpect(jsonPath("$.followUpAt").value("2026-12-20T12:00:00Z"))
            .andExpect(jsonPath("$.notes").value("Called"));
        var saved = org.mockito.ArgumentCaptor.forClass(com.fusioninnovation.model.EnquiryWorkflow.class);
        verify(workflows).save(saved.capture());
        when(workflows.findById(7L)).thenReturn(Optional.of(saved.getValue()));
        mvc.perform(patch("/api/admin/enquiries/7").with(user("admin").roles("ADMIN"))
            .contentType("application/json").content("{\"followUpAt\":null,\"notes\":\"\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.followUpAt").isEmpty())
            .andExpect(jsonPath("$.notes").value("" )).andExpect(jsonPath("$.status").value("CONTACTED"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{\"status\":\"BAD\"}", "{\"status\":null}", "{\"notes\":null}",
        "{\"followUpAt\":\"tomorrow\"}", "{\"followUpAt\":123}", "{\"kind\":\"SUPPORT\"}", "[]"})
    void invalidPatch(String body) throws Exception {
        mvc.perform(patch("/api/admin/enquiries/1").with(user("admin").roles("ADMIN"))
            .contentType("application/json").content(body)).andExpect(status().isBadRequest());
        verifyNoInteractions(enquiries, workflows);
    }

    @Test void missingPatchReturns404AndLongNotesRejected() throws Exception {
        mvc.perform(patch("/api/admin/enquiries/99").with(user("admin").roles("ADMIN"))
            .contentType("application/json").content("{}" )).andExpect(status().isNotFound());
        mvc.perform(patch("/api/admin/enquiries/1").with(user("admin").roles("ADMIN"))
            .contentType("application/json").content(json.writeValueAsString(Map.of("notes", "x".repeat(5001)))))
            .andExpect(status().isBadRequest());
        verify(workflows, never()).save(any());
    }

    @ParameterizedTest @ValueSource(strings = {"SALES", "CAREERS", "SUPPORT"})
    void kindIsPersisted(String kind) throws Exception {
        var body = validEnquiry(); body.put("kind", kind);
        mvc.perform(submit("/api/enquiries", body)).andExpect(status().isCreated());
        var saved = org.mockito.ArgumentCaptor.forClass(com.fusioninnovation.model.EnquiryWorkflow.class);
        verify(workflows).save(saved.capture());
        assertThat(saved.getValue().getKind().name()).isEqualTo(kind);
    }

    @Test void failedMailStillReturnsReceivedAndTracksFailure() throws Exception {
        var w = new com.fusioninnovation.model.EnquiryWorkflow(1L, com.fusioninnovation.model.EnquiryWorkflow.Kind.SALES);
        when(workflows.findById(1L)).thenReturn(Optional.of(w));
        when(notifier.notify(any())).thenReturn(com.fusioninnovation.model.EnquiryWorkflow.NotificationStatus.FAILED);
        mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("received"));
        assertThat(w.getNotificationStatus()).isEqualTo(com.fusioninnovation.model.EnquiryWorkflow.NotificationStatus.FAILED);
        var order = inOrder(enquiries, workflows, notifier);
        order.verify(enquiries).save(any());
        order.verify(workflows).save(any());
        order.verify(notifier).notify(any());
    }
    @Test void contextHasNoDatabaseOrSeeder() {
        assertThat(context.getBeansOfType(DataSource.class)).isEmpty();
        assertThat(context.getBeansOfType(jakarta.persistence.EntityManagerFactory.class)).isEmpty();
        assertThat(context.getBeansOfType(com.fusioninnovation.security.AdminSeeder.class)).isEmpty();
    }

    @Test void publicEnquiryIsValidatedAndNormalized() throws Exception {
        mvc.perform(submit("/api/enquiries", validEnquiry()))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("received"));
        var saved = org.mockito.ArgumentCaptor.forClass(Enquiry.class);
        verify(enquiries).save(saved.capture());
        assertThat(saved.getValue().getName()).isEqualTo("Alice");
        assertThat(saved.getValue().getEmail()).isEqualTo("alice@example.com");
        assertThat(saved.getValue().getService()).isEqualTo("Design");
        assertThat(saved.getValue().getMessage()).isEqualTo("Please contact me.");
        var workflow = org.mockito.ArgumentCaptor.forClass(com.fusioninnovation.model.EnquiryWorkflow.class);
        verify(workflows).save(workflow.capture());
        assertThat(workflow.getValue().getKind()).isEqualTo(com.fusioninnovation.model.EnquiryWorkflow.Kind.SALES);
    }

    static Stream<Map<String, String>> invalidEnquiries() {
        return Stream.of(new String[]{"name", " "}, new String[]{"name", "x".repeat(101)},
            new String[]{"email", "bad-email"}, new String[]{"email", ""},
            new String[]{"email", "x".repeat(140) + "@example.com"},
            new String[]{"service", ""}, new String[]{"service", "x".repeat(61)},
            new String[]{"message", "abcd"}, new String[]{"message", "x".repeat(2001)},
            new String[]{"message", "     "}, new String[]{"kind", "OTHER"}).map(pair -> {
                var body = validEnquiry(); body.put(pair[0], pair[1]); return body;
            });
    }

    @ParameterizedTest @MethodSource("invalidEnquiries")
    void invalidEnquiryNeverReachesRepository(Map<String, String> body) throws Exception {
        mvc.perform(submit("/api/enquiries", body)).andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Please check the details you entered."));
        verifyNoInteractions(enquiries);
    }

    @Test void malformedJsonIsRejected() throws Exception {
        mvc.perform(post("/api/enquiries").contentType("application/json").content("{"))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(enquiries);
    }

    @Test void repositoryFailureDoesNotLeakDetails() throws Exception {
        doThrow(new IllegalStateException("private database details")).when(enquiries).save(any());
        mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isInternalServerError())
            .andExpect(content().json("{\"error\":\"Something went wrong. Please try again.\"}"));
    }

    @Test void anonymousAndInvalidTokensCannotReadOrDelete() throws Exception {
        for (String token : List.of("", "Bearer invalid", "Bearer " + new JwtService("different-secret-012345678901234567890").create("admin"))) {
            mvc.perform(get("/api/admin/enquiries").header("Authorization", token)).andExpect(status().isForbidden());
            mvc.perform(delete("/api/admin/enquiries/1").header("Authorization", token)).andExpect(status().isForbidden());
        }
        verifyNoInteractions(enquiries);
    }

    @Test void nonAdminCannotRead() throws Exception {
        mvc.perform(get("/api/admin/enquiries").with(user("reader").roles("USER")))
            .andExpect(status().isForbidden());
        verifyNoInteractions(enquiries);
    }

    @Test void validJwtCanReadAndDeleteExistingOrMissingEnquiry() throws Exception {
        String bearer = "Bearer " + jwt.create("admin");
        when(enquiries.findTop500ByOrderByIdDesc()).thenReturn(List.of(new Enquiry("Alice", "a@example.com", "Design", "Hello there")));
        mvc.perform(get("/api/admin/enquiries").header("Authorization", bearer)).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].name").value("Alice"))
            .andExpect(jsonPath("$[0].kind").value("SALES")).andExpect(jsonPath("$[0].status").value("NEW"));
        when(enquiries.existsById(1L)).thenReturn(true);
        mvc.perform(delete("/api/admin/enquiries/1").header("Authorization", bearer)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/admin/enquiries/2").header("Authorization", bearer)).andExpect(status().isNoContent());
        verify(enquiries).deleteById(1L);
        verify(enquiries, never()).deleteById(2L);
    }

    @Test void otherRoutesAreDeniedEvenToAdmin() throws Exception {
        mvc.perform(get("/api/enquiries").header("Authorization", "Bearer " + jwt.create("admin")))
            .andExpect(status().isForbidden());
    }

    @Test void allowedPreflightNeedsNoAuthentication() throws Exception {
        mvc.perform(options("/api/admin/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "DELETE").header("Access-Control-Request-Headers", "Authorization"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", "https://client.example"));
        verifyNoInteractions(enquiries);
    }

    @Test void disallowedCorsOriginMethodAndHeaderAreRejected() throws Exception {
        mvc.perform(options("/api/enquiries").header("Origin", "https://evil.example")
            .header("Access-Control-Request-Method", "POST")).andExpect(status().isForbidden())
            .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(options("/api/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "PUT")).andExpect(status().isForbidden());
        mvc.perform(options("/api/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "POST").header("Access-Control-Request-Headers", "X-Unsupported"))
            .andExpect(status().isForbidden());
    }

    @Test void actualCorsPostReturnsOriginHeader() throws Exception {
        mvc.perform(submit("/api/enquiries", validEnquiry()).header("Origin", "https://client.example"))
            .andExpect(status().isCreated()).andExpect(header().string("Access-Control-Allow-Origin", "https://client.example"));
    }

    @Test void successfulLoginReturnsUsableJwt() throws Exception {
        when(users.findByUsername("admin")).thenReturn(Optional.of(new AdminUser("admin", encoder.encode("correct-password"))));
        var result = mvc.perform(submit("/api/auth/login", Map.of("username", "admin", "password", "correct-password")))
            .andExpect(status().isOk()).andReturn();
        String token = json.readTree(result.getResponse().getContentAsString()).get("token").asText();
        assertThat(jwt.verify(token)).isEqualTo("admin");
        mvc.perform(get("/api/admin/enquiries").header("Authorization", "Bearer " + token)).andExpect(status().isOk());
    }

    @ParameterizedTest @ValueSource(booleans = {true, false})
    void wrongPasswordAndUnknownUserReturnSameEmptyUnauthorizedResponse(boolean exists) throws Exception {
        when(users.findByUsername("admin")).thenReturn(exists
            ? Optional.of(new AdminUser("admin", encoder.encode("correct-password"))) : Optional.empty());
        mvc.perform(submit("/api/auth/login", Map.of("username", "admin", "password", "wrong")))
            .andExpect(status().isUnauthorized()).andExpect(content().string(""));
    }

    @ParameterizedTest @ValueSource(strings = {"{}", "{\"username\":\"admin\",\"password\":\"\"}", "{\"username\":\" \",\"password\":\"password\"}"})
    void invalidLoginNeverQueriesUsers(String body) throws Exception {
        mvc.perform(post("/api/auth/login").with(r -> { r.setRemoteAddr(ip); return r; })
            .contentType("application/json").content(body)).andExpect(status().isBadRequest());
        verifyNoInteractions(users);
    }

    @Test void securityChainLimitsPublicPosts() throws Exception {
        for (int i = 0; i < 5; i++) mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isCreated());
        mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isTooManyRequests());
        verify(enquiries, times(5)).save(any());
        for (int i = 0; i < 5; i++) mvc.perform(submit("/api/auth/login", Map.of("username", "unknown", "password", "wrong")))
            .andExpect(status().isUnauthorized());
        mvc.perform(submit("/api/auth/login", Map.of("username", "unknown", "password", "wrong")))
            .andExpect(status().isTooManyRequests());
        verify(users, times(5)).findByUsername("unknown");
    }
}
