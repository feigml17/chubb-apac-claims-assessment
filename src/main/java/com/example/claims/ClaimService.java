package com.example.claims;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.UUID;

@Service
public class ClaimService {
    private final Map<String, Claim> claims = new ConcurrentHashMap<>();

    public ClaimService() {
        var sample = new Claim("CLM-DEMO01", "Avery Tan", "avery@example.com", "Singapore",
                java.time.LocalDate.now().minusDays(2), "Rear bumper damaged in a car park.",
                new java.math.BigDecimal("1250.00"));
        claims.put(sample.reference, sample);
    }

    public Claim create(ClaimRequests.CreateClaim input) {
        String reference = "CLM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        Claim claim = new Claim(reference, input.claimantName(), input.claimantEmail(), input.market(),
                input.incidentDate(), input.description(), input.claimedAmount());
        claims.put(reference, claim);
        return claim;
    }

    public List<Claim> list() {
        return claims.values().stream().sorted(Comparator.comparing((Claim c) -> c.submittedAt).reversed()).toList();
    }

    public Claim get(String reference) {
        Claim claim = claims.get(reference.toUpperCase(Locale.ROOT));
        if (claim == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found");
        return claim;
    }

    public Claim assign(String reference, ClaimRequests.OfficerAction action) {
        Claim claim = get(reference);
        requireStatus(claim, Claim.Status.SUBMITTED);
        claim.assignedOfficer = action.officer();
        claim.status = Claim.Status.IN_REVIEW;
        event(claim, action.note() == null || action.note().isBlank() ? "Claim assigned for review" : action.note(), action.officer());
        return claim;
    }

    public Claim requestInformation(String reference, ClaimRequests.InformationRequest action) {
        Claim claim = get(reference);
        requireStatus(claim, Claim.Status.IN_REVIEW);
        claim.informationRequest = action.question();
        claim.claimantResponse = null;
        claim.status = Claim.Status.INFORMATION_REQUESTED;
        event(claim, "Information requested: " + action.question(), action.officer());
        return claim;
    }

    public Claim respond(String reference, ClaimRequests.ClaimantResponse action) {
        Claim claim = get(reference);
        requireStatus(claim, Claim.Status.INFORMATION_REQUESTED);
        claim.claimantResponse = action.response();
        claim.status = Claim.Status.IN_REVIEW;
        event(claim, "Claimant provided additional information", claim.claimantName);
        return claim;
    }

    public Claim decide(String reference, ClaimRequests.Decision action, Claim.Status decision) {
        Claim claim = get(reference);
        requireStatus(claim, Claim.Status.IN_REVIEW);
        claim.status = decision;
        String actionLabel = decision == Claim.Status.APPROVED ? "Claim approved" : "Claim rejected";
        event(claim, actionLabel + ": " + action.reason(), action.officer());
        return claim;
    }

    private void requireStatus(Claim claim, Claim.Status expected) {
        if (claim.status != expected) throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Expected status " + expected + " but claim is " + claim.status);
    }

    private void event(Claim claim, String note, String actor) {
        claim.history.add(new Claim.ClaimEvent(claim.status, note, actor, java.time.Instant.now()));
    }
}
