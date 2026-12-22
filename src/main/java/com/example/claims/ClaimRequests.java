package com.example.claims;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class ClaimRequests {
    private ClaimRequests() {}

    public record CreateClaim(
            @NotBlank String claimantName,
            @Email @NotBlank String claimantEmail,
            @NotBlank @Pattern(regexp = "Singapore|Hong Kong|Australia|Malaysia|Thailand|Indonesia") String market,
            @NotNull @PastOrPresent LocalDate incidentDate,
            @NotBlank @Size(max = 2000) String description,
            @NotNull @DecimalMin("0.01") BigDecimal claimedAmount) {}

    public record OfficerAction(@NotBlank String officer, String note) {}
    public record InformationRequest(@NotBlank String officer, @NotBlank String question) {}
    public record ClaimantResponse(@NotBlank String response) {}
    public record Decision(@NotBlank String officer, @NotBlank @Size(max = 1000) String reason) {}
}
