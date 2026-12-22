package com.example.claims;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
@CrossOrigin(origins = {"http://localhost:4200", "http://127.0.0.1:4200"})
public class ClaimController {
    private final ClaimService service;
    public ClaimController(ClaimService service) { this.service = service; }

    @PostMapping public Claim create(@Valid @RequestBody ClaimRequests.CreateClaim input) { return service.create(input); }
    @GetMapping public List<Claim> list() { return service.list(); }
    @GetMapping("/{reference}") public Claim get(@PathVariable String reference) { return service.get(reference); }
    @PostMapping("/{reference}/assign") public Claim assign(@PathVariable String reference, @Valid @RequestBody ClaimRequests.OfficerAction input) { return service.assign(reference, input); }
    @PostMapping("/{reference}/information-requests") public Claim requestInformation(@PathVariable String reference, @Valid @RequestBody ClaimRequests.InformationRequest input) { return service.requestInformation(reference, input); }
    @PostMapping("/{reference}/responses") public Claim respond(@PathVariable String reference, @Valid @RequestBody ClaimRequests.ClaimantResponse input) { return service.respond(reference, input); }
    @PostMapping("/{reference}/approve") public Claim approve(@PathVariable String reference, @Valid @RequestBody ClaimRequests.Decision input) { return service.decide(reference, input, Claim.Status.APPROVED); }
    @PostMapping("/{reference}/reject") public Claim reject(@PathVariable String reference, @Valid @RequestBody ClaimRequests.Decision input) { return service.decide(reference, input, Claim.Status.REJECTED); }
}
