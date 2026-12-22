package com.example.claims;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class Claim {
    public enum Status { SUBMITTED, IN_REVIEW, INFORMATION_REQUESTED, APPROVED, REJECTED }
    private static final Map<String, String> MARKET_CURRENCIES = Map.of(
            "Singapore", "SGD", "Hong Kong", "HKD", "Australia", "AUD",
            "Malaysia", "MYR", "Thailand", "THB", "Indonesia", "IDR");

    public String reference;
    public String claimantName;
    public String claimantEmail;
    public String market;
    public final String currencyCode;
    public LocalDate incidentDate;
    public String description;
    public BigDecimal claimedAmount;
    public String assignedOfficer;
    public Status status;
    public String informationRequest;
    public String claimantResponse;
    public final Instant submittedAt;
    public final List<ClaimEvent> history = new ArrayList<>();

    public Claim(String reference, String claimantName, String claimantEmail, String market,
                 LocalDate incidentDate, String description, BigDecimal claimedAmount) {
        this.reference = reference;
        this.claimantName = claimantName;
        this.claimantEmail = claimantEmail;
        this.market = market;
        this.currencyCode = currencyForMarket(market);
        this.incidentDate = incidentDate;
        this.description = description;
        this.claimedAmount = claimedAmount;
        this.status = Status.SUBMITTED;
        this.submittedAt = Instant.now();
        this.history.add(new ClaimEvent(status, "Claim submitted", "Claimant", submittedAt));
    }

    public static String currencyForMarket(String market) {
        return MARKET_CURRENCIES.get(market);
    }

    public record ClaimEvent(Status status, String note, String actor, Instant at) {}
}
