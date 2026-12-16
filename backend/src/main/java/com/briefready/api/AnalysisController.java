
// package com.briefready.api;

// import java.util.ArrayList;
// import java.util.HashSet;
// import java.util.List;
// import java.util.Locale;
// import java.util.Map;
// import java.util.Set;
// import java.util.regex.Matcher;
// import java.util.regex.Pattern;

// import org.springframework.http.HttpStatus;
// import org.springframework.web.bind.annotation.CrossOrigin;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RestController;
// import org.springframework.web.server.ResponseStatusException;

// @RestController
// @RequestMapping("/api")
// @CrossOrigin(origins = {
//     "http://localhost:5173",
//     "http://127.0.0.1:5173",
//     "https://briefready-7ddo.netlify.app"
// })
// public class AnalysisController {

//     public record Request(String requestText) {}

//     public record Finding(
//         String id,
//         String category,
//         String title,
//         String detail,
//         String evidence,
//         String priority
//     ) {}

//     public record RiskItem(
//         String category,
//         String level,
//         String title,
//         String reason,
//         String impact,
//         String mitigation,
//         int points
//     ) {}

//     public record RiskReport(
//         int score,
//         String level,
//         String summary,
//         List<RiskItem> risks
//     ) {}

//     public record Result(
//         String projectTitle,
//         List<Finding> confirmed,
//         List<Finding> unclear,
//         List<Finding> missing,
//         List<String> questions,
//         List<String> checklist,
//         String brief,
//         RiskReport riskReport
//     ) {}

//     @GetMapping("/health")
//     public Map<String, String> health() {
//         return Map.of(
//             "status", "UP",
//             "service", "BriefReady API"
//         );
//     }

//     @PostMapping("/analyse")
//     public Result analyse(@RequestBody Request req) {

//         if (req == null || req.requestText() == null
//                 || req.requestText().trim().length() < 20) {
//             throw new ResponseStatusException(
//                 HttpStatus.BAD_REQUEST,
//                 "Enter at least 20 characters."
//             );
//         }

//         String text = req.requestText().trim();
//         String lower = text.toLowerCase(Locale.ROOT);

//         List<Finding> confirmed = new ArrayList<>();
//         List<Finding> unclear = new ArrayList<>();
//         List<Finding> missing = new ArrayList<>();
//         List<String> questions = new ArrayList<>();

//         int[] id = {1};

//         // 1. Extract explicitly mentioned features.

//         String[] terms = {
//             "website", "web app", "mobile app", "android",
//             "ios", "dashboard", "payment", "login",
//             "booking", "order", "notification", "admin panel",
//             "report", "search", "cart", "mobile",
//             "responsive", "email", "sms"
//         };

//         Set<String> seen = new HashSet<>();

//         for (String term : terms) {
//             Matcher matcher = Pattern.compile(
//                 Pattern.quote(term),
//                 Pattern.CASE_INSENSITIVE
//             ).matcher(text);

//             if (matcher.find() && seen.add(term)) {
//                 confirmed.add(new Finding(
//                     "C" + id[0]++,
//                     "Confirmed",
//                     cap(term),
//                     "Explicitly mentioned in the request.",
//                     quote(text, matcher.start(), matcher.end()),
//                     "Normal"
//                 ));
//             }
//         }

//         // 2. Extract budget.

//         Matcher budgetMatcher = Pattern.compile(
//             "(?i)(?:₹|rs\\.?\\s*|inr\\s*|\\$\\s*|usd\\s*)"
//             + "\\s*[\\d,]+(?:\\.\\d+)?\\s*(?:k|lakh|lakhs)?"
//             + "|(?:budget|cost|price range)\\s*"
//             + "(?:is|of|:|around|approximately)?\\s*"
//             + "(?:₹|rs\\.?\\s*|inr\\s*|\\$\\s*|usd\\s*)?"
//             + "[\\d,]+(?:\\.\\d+)?\\s*(?:k|lakh|lakhs)?"
//         ).matcher(text);

//         boolean hasBudget = budgetMatcher.find();

//         if (hasBudget) {
//             confirmed.add(new Finding(
//                 "C" + id[0]++,
//                 "Confirmed",
//                 "Budget",
//                 "The client has explicitly stated a budget.",
//                 quote(text, budgetMatcher.start(), budgetMatcher.end()),
//                 "High"
//             ));
//         }

//         // 3. Extract delivery timeline.

//         // Exact dates or measurable durations can be confirmed. Relative
//         // deadlines (for example, "before next month") are present but unclear.
//         Matcher timelineMatcher = Pattern.compile(
//             "(?i)(?:within\\s+\\d+\\s+(?:days?|weeks?|months?)"
//             + "|\\d+\\s+(?:days?|weeks?|months?)\\s+(?:deadline|delivery|timeline)"
//             + "|by\\s+(?:\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?|"
//             + "(?:january|february|march|april|may|june|july|august|september|october|november|december)\\s+\\d{1,2}))"
//         ).matcher(text);

//         boolean hasExactTimeline = timelineMatcher.find();

//         Matcher relativeTimelineMatcher = Pattern.compile(
//             "(?i)\\b(?:before|by|within|in)\\s+(?:the\\s+)?"
//             + "(?:next|coming)\\s+(?:day|week|month|quarter|year)s?\\b"
//             + "|\\b(?:next|coming)\\s+(?:week|month|quarter|year)\\b"
//             + "|\\b(?:asap|as soon as possible)\\b"
//         ).matcher(text);

//         boolean hasRelativeTimeline = !hasExactTimeline && relativeTimelineMatcher.find();
//         boolean hasTimeline = hasExactTimeline || hasRelativeTimeline;

//         if (hasExactTimeline) {
//             confirmed.add(new Finding(
//                 "C" + id[0]++, "Confirmed", "Delivery timeline",
//                 "A measurable delivery duration or calendar date is stated.",
//                 quote(text, timelineMatcher.start(), timelineMatcher.end()), "High"
//             ));
//         } else if (hasRelativeTimeline) {
//             unclear.add(new Finding(
//                 "U" + id[0]++, "Unclear", "Delivery timeline",
//                 "A relative deadline is mentioned, but the exact date or time period needs confirmation.",
//                 quote(text, relativeTimelineMatcher.start(), relativeTimelineMatcher.end()), "High"
//             ));
//             questions.add(
//                 "What exact calendar date is the delivery deadline, and are there any milestone dates?"
//             );
//         }

//         // 4. Extract target users.

//         Matcher userMatcher = Pattern.compile(
//             "(?i)\\b(customers?|users?|students?|staff|"
//             + "employees?|patients?|teachers?|admins?|"
//             + "visitors?|buyers?|sellers?)\\b"
//         ).matcher(text);

//         boolean hasUsers = userMatcher.find();

//         if (hasUsers) {
//             confirmed.add(new Finding(
//                 "C" + id[0]++,
//                 "Confirmed",
//                 "Target users",
//                 "A user group is explicitly mentioned.",
//                 quote(text, userMatcher.start(), userMatcher.end()),
//                 "Normal"
//             ));
//         }

//         // 5. Detect vague requirements.

//         String[] vagueTerms = {
//             "modern", "user-friendly", "fast", "secure",
//             "easy", "attractive", "simple", "soon", "cheap"
//         };

//         for (String term : vagueTerms) {
//             Matcher matcher = Pattern.compile(
//                 "\\b" + Pattern.quote(term) + "\\b",
//                 Pattern.CASE_INSENSITIVE
//             ).matcher(text);

//             if (matcher.find()) {
//                 unclear.add(new Finding(
//                     "U" + id[0]++,
//                     "Unclear",
//                     cap(term),
//                     "Subjective wording; ask for measurable acceptance criteria.",
//                     quote(text, matcher.start(), matcher.end()),
//                     "High"
//                 ));
//             }
//         }

//         // 6. Check whether deliverables are specified.

//         boolean hasDeliverables = Pattern.compile(
//             "(?i)\\b(pages?|screens?|modules?|deliverables?)\\b"
//         ).matcher(text).find();

//         // 7. Check acceptance criteria.

//         boolean hasAcceptance = Pattern.compile(
//             "(?i)\\b(acceptance criteria|success criteria|"
//             + "performance target|response time|"
//             + "must pass|test criteria)\\b"
//         ).matcher(text).find();

//         // 8. Check maintenance correctly.
//         // Generic 'support' is intentionally excluded.
//         // 'Support online payments' is not maintenance.

//         boolean hasMaintenance = Pattern.compile(
//             "(?i)\\b(maintenance|post-launch|after launch|"
//             + "ongoing support|technical support|"
//             + "warranty|bug fixes)\\b"
//         ).matcher(text).find();

//         // 9. Generate missing findings and questions.

//         if (!hasBudget) {
//             addMissing(
//                 missing, id, "Budget",
//                 "No budget or price range was stated."
//             );

//             questions.add(
//                 "What is the approved budget or expected price range?"
//             );
//         }

//         if (!hasUsers) {
//             addMissing(
//                 missing, id, "Target users",
//                 "Primary user groups are not clearly identified."
//             );

//             questions.add(
//                 "Who are the primary users, and what should each user be able to do?"
//             );
//         }

//         if (!hasDeliverables) {
//             addMissing(
//                 missing, id, "Deliverables",
//                 "Exact pages, screens or final deliverables are not listed."
//             );

//             questions.add(
//                 "Which exact pages, screens or modules must be included in the first release?"
//             );
//         }

//         if (!hasAcceptance) {
//             addMissing(
//                 missing, id, "Acceptance criteria",
//                 "No measurable conditions for accepting the work are stated."
//             );

//             questions.add(
//                 "How will the client measure whether the completed project is successful?"
//             );
//         }

//         if (!hasMaintenance) {
//             addMissing(
//                 missing, id, "Maintenance",
//                 "Post-launch support expectations are not specified."
//             );

//             questions.add(
//                 "Is post-launch maintenance or technical support required?"
//             );
//         }

//         if (!hasTimeline) {
//             addMissing(
//                 missing, id, "Delivery timeline",
//                 "No specific delivery deadline was identified."
//             );

//             questions.add(
//                 "What is the expected delivery date or project deadline?"
//             );
//         }

//         // 10. Generate questions for unclear requirements.

//         for (Finding finding : unclear) {

//             if (finding.title().equalsIgnoreCase("Modern")) {
//                 questions.add(
//                     "What does 'modern' mean here? Can you share reference websites or design examples?"
//                 );
//             }

//             if (finding.title().equalsIgnoreCase("Fast")) {
//                 questions.add(
//                     "What response-time or performance target would count as fast?"
//                 );
//             }

//             if (finding.title().equalsIgnoreCase("Secure")) {
//                 questions.add(
//                     "What security requirements or standards must the project follow?"
//                 );
//             }

//             if (finding.title().equalsIgnoreCase("User-friendly")) {
//                 questions.add(
//                     "What should make the experience user-friendly for your customers?"
//                 );
//             }
//         }

//         if (questions.isEmpty()) {
//             questions.add(
//                 "Which requirement is most important for the first release, and how will success be measured?"
//             );
//         }

//         // 11. Generate project title.

//         String title;

//         if (lower.contains("bakery")) {
//             title = "Bakery Website — Project Brief";
//         } else if (lower.contains("e-commerce")
//                 || lower.contains("ecommerce")) {
//             title = "E-commerce Project — Project Brief";
//         } else if (lower.contains("website")) {
//             title = "Website Project — Project Brief";
//         } else if (lower.contains("mobile app")) {
//             title = "Mobile App — Project Brief";
//         } else {
//             title = "New Project — Requirement Brief";
//         }

//         // 12. Generate checklist.

//         List<String> checklist = List.of(
//             "Confirm scope, users, budget and delivery date with the client",
//             "Convert confirmed requirements into user stories and acceptance criteria",
//             "Create and review wireframes before implementation",
//             "Implement the agreed first-release features",
//             "Test acceptance criteria on desktop and mobile",
//             "Obtain client review and record requested changes"
//         );

//         // 13. Calculate project risks from detected findings.

//         RiskReport riskReport = buildRiskReport(confirmed, unclear, missing);

//         // 14. Generate editable project brief.

//         StringBuilder brief = new StringBuilder();

//         brief.append("# ").append(title).append("\n\n");

//         brief.append("## Original request\n");
//         brief.append(text).append("\n\n");

//         brief.append("## Confirmed requirements\n");

//         if (confirmed.isEmpty()) {
//             brief.append("- No specific feature confidently extracted.\n");
//         } else {
//             for (Finding f : confirmed) {
//                 brief.append("- ")
//                     .append(f.title())
//                     .append(" — ")
//                     .append(f.evidence())
//                     .append("\n");
//             }
//         }

//         brief.append("\n## Unclear requirements\n");

//         if (unclear.isEmpty()) {
//             brief.append(
//                 "- No obvious vague terms detected by this rule set.\n"
//             );
//         } else {
//             for (Finding f : unclear) {
//                 brief.append("- ")
//                     .append(f.title())
//                     .append(" — ")
//                     .append(f.detail())
//                     .append("\n");
//             }
//         }

//         brief.append("\n## Missing information\n");

//         if (missing.isEmpty()) {
//             brief.append(
//                 "- No missing information detected by this rule set.\n"
//             );
//         } else {
//             for (Finding f : missing) {
//                 brief.append("- ")
//                     .append(f.title())
//                     .append(" — ")
//                     .append(f.detail())
//                     .append("\n");
//             }
//         }

//         brief.append("\n## Questions for the client\n");

//         for (String question : questions) {
//             brief.append("- ")
//                 .append(question)
//                 .append("\n");
//         }

//         brief.append("\n## Delivery checklist\n");

//         for (String item : checklist) {
//             brief.append("- [ ] ")
//                 .append(item)
//                 .append("\n");
//         }

//         brief.append("\n## Project risk assessment\n");
//         brief.append("- Overall risk score: ")
//             .append(riskReport.score())
//             .append("/100\n");
//         brief.append("- Risk level: ")
//             .append(riskReport.level())
//             .append("\n");
//         brief.append("- Summary: ")
//             .append(riskReport.summary())
//             .append("\n\n");

//         if (riskReport.risks().isEmpty()) {
//             brief.append("- No risks detected by the current rule set.\n");
//         } else {
//             for (RiskItem risk : riskReport.risks()) {
//                 brief.append("### ")
//                     .append(risk.title())
//                     .append(" — ")
//                     .append(risk.level())
//                     .append("\n");
//                 brief.append("- Category: ")
//                     .append(risk.category())
//                     .append("\n");
//                 brief.append("- Reason: ")
//                     .append(risk.reason())
//                     .append("\n");
//                 brief.append("- Potential impact: ")
//                     .append(risk.impact())
//                     .append("\n");
//                 brief.append("- Recommended action: ")
//                     .append(risk.mitigation())
//                     .append("\n\n");
//             }
//         }

//         brief.append("""
//             \n## Scope note
//             This is a draft generated from the supplied text. Client confirmation is required before work is estimated or started.
//             """);

//         return new Result(
//             title,
//             confirmed,
//             unclear,
//             missing,
//             questions,
//             checklist,
//             brief.toString(),
//             riskReport
//         );
//     }


//     // Rule-based project risk assessment. Points are weighted indicators,
//     // not probabilities of project failure.

//     private static RiskReport buildRiskReport(
//         List<Finding> confirmed,
//         List<Finding> unclear,
//         List<Finding> missing
//     ) {
//         List<RiskItem> risks = new ArrayList<>();
//         int score = 0;

//         for (Finding finding : missing) {
//             String key = finding.title().toLowerCase(Locale.ROOT);
//             int points;
//             String category;
//             String impact;
//             String mitigation;

//             switch (key) {
//                 case "budget" -> {
//                     points = 14;
//                     category = "Budget";
//                     impact = "Uncontrolled costs or disagreement about project affordability.";
//                     mitigation = "Agree on a budget range, payment milestones and change-request costs.";
//                 }
//                 case "deliverables" -> {
//                     points = 18;
//                     category = "Scope";
//                     impact = "The client and development team may disagree about what must be delivered.";
//                     mitigation = "List the exact pages, features, screens and final deliverables.";
//                 }
//                 case "acceptance criteria" -> {
//                     points = 18;
//                     category = "Quality";
//                     impact = "The team may finish development without a shared definition of success.";
//                     mitigation = "Write measurable acceptance criteria and review them with the client.";
//                 }
//                 case "delivery timeline" -> {
//                     points = 14;
//                     category = "Timeline";
//                     impact = "Unclear deadlines can cause scheduling conflicts and delayed delivery.";
//                     mitigation = "Agree on a target date, milestones and review deadlines.";
//                 }
//                 case "maintenance" -> {
//                     points = 8;
//                     category = "Operational";
//                     impact = "Post-launch responsibilities and support expectations may be disputed.";
//                     mitigation = "Define the maintenance period, support scope and ownership.";
//                 }
//                 default -> {
//                     points = 8;
//                     category = "Requirements";
//                     impact = "An unresolved requirement may create rework.";
//                     mitigation = "Clarify this requirement with the client before development.";
//                 }
//             }

//             risks.add(new RiskItem(
//                 category, riskLevel(points), finding.title(),
//                 finding.detail(), impact, mitigation, points
//             ));
//             score += points;
//         }

//         for (Finding finding : unclear) {
//             String title = finding.title();
//             int points = 10;
//             String category = "Requirement ambiguity";
//             String impact = "Different interpretations may lead to incorrect implementation.";
//             String mitigation = "Ask the client for a specific example or measurable requirement.";

//             if (title.equalsIgnoreCase("Modern")) {
//                 category = "UX and design";
//                 impact = "The delivered design may not match the client's expectations.";
//                 mitigation = "Request reference websites, brand guidelines and design approval.";
//             } else if (title.equalsIgnoreCase("Fast")) {
//                 points = 12;
//                 category = "Performance";
//                 impact = "Performance expectations may not be measurable or testable.";
//                 mitigation = "Agree on measurable page-load and response-time targets.";
//             } else if (title.equalsIgnoreCase("Secure")) {
//                 points = 15;
//                 category = "Security";
//                 impact = "Important security expectations may be overlooked.";
//                 mitigation = "Document authentication, authorization and data-protection requirements.";
//             } else if (title.equalsIgnoreCase("User-friendly")) {
//                 category = "UX and usability";
//                 impact = "The user experience may not match the intended users' needs.";
//                 mitigation = "Define key user journeys and validate them with representative users.";
//             } else if (title.equalsIgnoreCase("Delivery timeline")) {
//                 points = 8;
//                 category = "Timeline clarity";
//                 impact = "A relative deadline can be interpreted differently, making planning and milestone commitments uncertain.";
//                 mitigation = "Confirm the exact calendar deadline, time zone and intermediate milestones with the client.";
//             }

//             risks.add(new RiskItem(
//                 category, riskLevel(points), title, finding.detail(),
//                 impact, mitigation, points
//             ));
//             score += points;
//         }

//         // A payment feature can be confirmed while gateway and transaction
//         // details remain unspecified. Flag that integration decision separately.
//         boolean paymentMentioned = confirmed.stream().anyMatch(f ->
//             f.title().toLowerCase(Locale.ROOT).contains("payment"));
//         boolean paymentAlreadyRisked = risks.stream().anyMatch(r ->
//             r.title().toLowerCase(Locale.ROOT).contains("payment"));

//         if (paymentMentioned && !paymentAlreadyRisked) {
//             int points = 12;
//             risks.add(new RiskItem(
//                 "Technical integration", riskLevel(points),
//                 "Payment integration details", 
//                 "Payment is mentioned, but the payment provider and transaction flow are not specified.",
//                 "The chosen payment method may not meet the client's operational or customer needs.",
//                 "Confirm payment methods, gateway, transaction flow, refunds and failure handling.",
//                 points
//             ));
//             score += points;
//         }

//         score = Math.min(score, 100);
//         String level = score >= 70 ? "High" : score >= 35 ? "Medium" : "Low";
//         String summary = score >= 70
//             ? "Several important project decisions remain unresolved. Clarify them before development."
//             : score >= 35
//                 ? "Some project risks need attention before implementation."
//                 : "Few requirement risks were detected by the current rule set.";

//         return new RiskReport(score, level, summary, risks);
//     }

//     private static String riskLevel(int points) {
//         if (points >= 15) return "High";
//         if (points >= 10) return "Medium";
//         return "Low";
//     }

//     // Helper: Add a missing requirement.

//     private static void addMissing(
//         List<Finding> missing,
//         int[] id,
//         String title,
//         String detail
//     ) {
//         missing.add(new Finding(
//             "M" + id[0]++,
//             "Missing",
//             title,
//             detail,
//             "No supporting statement found in the submitted request.",
//             "Normal"
//         ));
//     }

//     // Helper: Capitalize text.

//     private static String cap(String value) {
//         return value.substring(0, 1).toUpperCase(Locale.ROOT)
//             + value.substring(1);
//     }

//     // Helper: Extract original evidence.

//     private static String quote(
//         String text,
//         int start,
//         int end
//     ) {
//         int left = start;
//         int right = end;

//         while (left > 0) {
//             char ch = text.charAt(left - 1);
//             if (ch == '.' || ch == '!' || ch == '?' || ch == '\n' || ch == '\r') {
//                 break;
//             }
//             left--;
//         }

//         while (right < text.length()) {
//             char ch = text.charAt(right);
//             if (ch == '.' || ch == '!' || ch == '?' || ch == '\n' || ch == '\r') {
//                 if (ch == '.' || ch == '!' || ch == '?') right++;
//                 break;
//             }
//             right++;
//         }

//         return "“" + text.substring(left, right).trim() + "”";
//     }
// }


package com.briefready.api;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173"
})
public class AnalysisController {

    // A clarification is kept separate from the original client request so
    // evidence from an answer is never misquoted as part of the original text.
    public record Clarification(
        String question,
        String answer,
        String source
    ) {}

    public record Request(
        String requestText,
        List<Clarification> clarifications
    ) {}

    public record Finding(
        String id,
        String category,
        String title,
        String detail,
        String evidence,
        String priority
    ) {}

    public record RiskItem(
        String category,
        String level,
        String title,
        String reason,
        String impact,
        String mitigation,
        int points
    ) {}

    public record RiskReport(
        int score,
        String level,
        String summary,
        List<RiskItem> risks
    ) {}

    public record Result(
        String projectTitle,
        List<Finding> confirmed,
        List<Finding> unclear,
        List<Finding> missing,
        List<String> questions,
        List<String> checklist,
        String brief,
        RiskReport riskReport
    ) {}

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of(
            "status", "UP",
            "service", "BriefReady API"
        );
    }

    @PostMapping("/analyse")
    public Result analyse(@RequestBody Request req) {

        if (req == null || req.requestText() == null
                || req.requestText().trim().length() < 20) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Enter at least 20 characters."
            );
        }

        // Keep the original request untouched. Clarification answers are
        // processed independently below and are never appended to this text.
        String text = req.requestText().trim();
        String lower = text.toLowerCase(Locale.ROOT);
        List<Clarification> clarifications = req.clarifications() == null
            ? List.of()
            : req.clarifications();

        List<Finding> confirmed = new ArrayList<>();
        List<Finding> unclear = new ArrayList<>();
        List<Finding> missing = new ArrayList<>();
        List<String> questions = new ArrayList<>();

        int[] id = {1};

        // 1. Extract explicitly mentioned features.

        String[] terms = {
            "website", "web app", "mobile app", "android",
            "ios", "dashboard", "payment", "login",
            "booking", "order", "notification", "admin panel",
            "report", "search", "cart", "mobile",
            "responsive", "email", "sms"
        };

        Set<String> seen = new HashSet<>();

        for (String term : terms) {
            Matcher matcher = Pattern.compile(
                Pattern.quote(term),
                Pattern.CASE_INSENSITIVE
            ).matcher(text);

            if (matcher.find() && seen.add(term)) {
                confirmed.add(new Finding(
                    "C" + id[0]++,
                    "Confirmed",
                    cap(term),
                    "Explicitly mentioned in the request.",
                    quote(text, matcher.start(), matcher.end()),
                    "Normal"
                ));
            }
        }

        // 2. Extract budget.

        Matcher budgetMatcher = Pattern.compile(
            "(?i)(?:₹|rs\\.?\\s*|inr\\s*|\\$\\s*|usd\\s*)"
            + "\\s*[\\d,]+(?:\\.\\d+)?\\s*(?:k|lakh|lakhs)?"
            + "|(?:budget|cost|price range)\\s*"
            + "(?:is|of|:|around|approximately)?\\s*"
            + "(?:₹|rs\\.?\\s*|inr\\s*|\\$\\s*|usd\\s*)?"
            + "[\\d,]+(?:\\.\\d+)?\\s*(?:k|lakh|lakhs)?"
        ).matcher(text);

        boolean hasBudget = budgetMatcher.find();

        if (hasBudget) {
            confirmed.add(new Finding(
                "C" + id[0]++,
                "Confirmed",
                "Budget",
                "The client has explicitly stated a budget.",
                quote(text, budgetMatcher.start(), budgetMatcher.end()),
                "High"
            ));
        }

        // 3. Extract delivery timeline.

        // Exact dates or measurable durations can be confirmed. Relative
        // deadlines (for example, "before next month") are present but unclear.
        Matcher timelineMatcher = Pattern.compile(
            "(?i)(?:within\\s+\\d+\\s+(?:days?|weeks?|months?)"
            + "|\\d+\\s+(?:days?|weeks?|months?)\\s+(?:deadline|delivery|timeline)"
            + "|(?:by\\s+)?(?:\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?|"
            + "\\d{1,2}\\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)(?:\\s+\\d{4})?|"
            + "(?:january|february|march|april|may|june|july|august|september|october|november|december)\\s+\\d{1,2}(?:,?\\s+\\d{4})?))"
        ).matcher(text);

        boolean hasExactTimeline = timelineMatcher.find();

        Matcher relativeTimelineMatcher = Pattern.compile(
            "(?i)\\b(?:before|by|within|in)\\s+(?:the\\s+)?"
            + "(?:next|coming)\\s+(?:day|week|month|quarter|year)s?\\b"
            + "|\\b(?:next|coming)\\s+(?:week|month|quarter|year)\\b"
            + "|\\b(?:asap|as soon as possible)\\b"
        ).matcher(text);

        boolean hasRelativeTimeline = !hasExactTimeline && relativeTimelineMatcher.find();
        boolean hasTimeline = hasExactTimeline || hasRelativeTimeline;

        if (hasExactTimeline) {
            confirmed.add(new Finding(
                "C" + id[0]++, "Confirmed", "Delivery timeline",
                "A measurable delivery duration or calendar date is stated.",
                quote(text, timelineMatcher.start(), timelineMatcher.end()), "High"
            ));
        } else if (hasRelativeTimeline) {
            unclear.add(new Finding(
                "U" + id[0]++, "Unclear", "Delivery timeline",
                "A relative deadline is mentioned, but the exact date or time period needs confirmation.",
                quote(text, relativeTimelineMatcher.start(), relativeTimelineMatcher.end()), "High"
            ));
            questions.add(
                "What exact calendar date is the delivery deadline, and are there any milestone dates?"
            );
        }

        // 4. Extract target users.

        Matcher userMatcher = Pattern.compile(
            "(?i)\\b(customers?|users?|students?|staff|"
            + "employees?|patients?|teachers?|admins?|"
            + "visitors?|buyers?|sellers?)\\b"
        ).matcher(text);

        boolean hasUsers = userMatcher.find();

        if (hasUsers) {
            confirmed.add(new Finding(
                "C" + id[0]++,
                "Confirmed",
                "Target users",
                "A user group is explicitly mentioned.",
                quote(text, userMatcher.start(), userMatcher.end()),
                "Normal"
            ));
        }

        // 5. Detect vague requirements.

        String[] vagueTerms = {
            "modern", "user-friendly", "fast", "secure",
            "easy", "attractive", "simple", "soon", "cheap"
        };

        for (String term : vagueTerms) {
            Matcher matcher = Pattern.compile(
                "\\b" + Pattern.quote(term) + "\\b",
                Pattern.CASE_INSENSITIVE
            ).matcher(text);

            if (matcher.find()) {
                unclear.add(new Finding(
                    "U" + id[0]++,
                    "Unclear",
                    cap(term),
                    "Subjective wording; ask for measurable acceptance criteria.",
                    quote(text, matcher.start(), matcher.end()),
                    "High"
                ));
            }
        }

        // 6. Check whether deliverables are specified.

        boolean hasDeliverables = Pattern.compile(
            "(?i)\\b(pages?|screens?|modules?|deliverables?)\\b"
        ).matcher(text).find();

        // 7. Check acceptance criteria.

        boolean hasAcceptance = Pattern.compile(
            "(?i)\\b(acceptance criteria|success criteria|"
            + "performance target|response time|"
            + "must pass|test criteria)\\b"
        ).matcher(text).find();

        // 8. Check maintenance correctly.
        // Generic 'support' is intentionally excluded.
        // 'Support online payments' is not maintenance.

        boolean hasMaintenance = Pattern.compile(
            "(?i)\\b(maintenance|post-launch|after launch|"
            + "ongoing support|technical support|"
            + "warranty|bug fixes)\\b"
        ).matcher(text).find();

        // 8A. Apply client clarification answers by question type.
        // Keep clarification evidence separate from the original request.
        for (Clarification clarification : clarifications) {
            if (clarification == null || clarification.answer() == null
                    || clarification.answer().isBlank()) {
                continue;
            }

            String question = clarification.question() == null
                ? "" : clarification.question().toLowerCase(Locale.ROOT);
            String answer = clarification.answer().trim();
            String source = clarification.source() == null || clarification.source().isBlank()
                ? "CLIENT_CLARIFICATION" : clarification.source().trim();
            String evidence = "“" + answer + "” [" + source + "]";

            // Budget clarification.
            if (question.contains("budget") || question.contains("price")
                    || question.contains("cost")) {
                if (!hasBudget) {
                    confirmed.add(new Finding(
                        "C" + id[0]++, "Confirmed", "Budget",
                        "Budget supplied in a client clarification.", evidence, "High"
                    ));
                    hasBudget = true;
                }
            }
            // Exact or relative delivery date.
            else if (question.contains("deadline") || question.contains("delivery")
                    || question.contains("timeline") || question.contains("date")) {
                if (containsExactTimeline(answer)) {
                    confirmed.add(new Finding(
                        "C" + id[0]++, "Confirmed", "Delivery timeline",
                        "An exact date or measurable duration was supplied in a client clarification.",
                        evidence, "High"
                    ));
                    hasExactTimeline = true;
                    hasRelativeTimeline = false;
                    hasTimeline = true;
                    unclear.removeIf(f -> f.title().equalsIgnoreCase("Delivery timeline"));
                    questions.removeIf(q -> q.toLowerCase(Locale.ROOT).contains("exact calendar date"));
                } else if (containsRelativeTimeline(answer)) {
                    unclear.removeIf(f -> f.title().equalsIgnoreCase("Delivery timeline"));
                    unclear.add(new Finding(
                        "U" + id[0]++, "Unclear", "Delivery timeline",
                        "The clarification still gives a relative deadline; an exact date is needed.",
                        evidence, "High"
                    ));
                    hasRelativeTimeline = true;
                    hasTimeline = true;
                }
            }
            // Deliverables/pages: split a list into distinct findings.
            else if (question.contains("page") || question.contains("screen")
                    || question.contains("module") || question.contains("deliverable")) {
                if (!hasDeliverables) {
                    List<String> deliverables = splitDeliverables(answer);
                    if (deliverables.isEmpty()) deliverables = List.of(answer);
                    for (String item : deliverables) {
                        confirmed.add(new Finding(
                            "C" + id[0]++, "Confirmed", "Deliverable",
                            "Deliverable supplied in a client clarification.",
                            "“" + item + "” [" + source + "]", "Normal"
                        ));
                    }
                    hasDeliverables = true;
                }
            }
            // Success criteria / measurable acceptance.
            else if (question.contains("success") || question.contains("acceptance")
                    || question.contains("measure")) {
                if (!hasAcceptance) {
                    confirmed.add(new Finding(
                        "C" + id[0]++, "Confirmed", "Acceptance criteria",
                        "Success criteria supplied in a client clarification.", evidence, "High"
                    ));
                    hasAcceptance = true;
                }
            }
            // Post-launch maintenance.
            else if (question.contains("maintenance") || question.contains("support")
                    || question.contains("post-launch") || question.contains("warranty")) {
                if (!hasMaintenance) {
                    confirmed.add(new Finding(
                        "C" + id[0]++, "Confirmed", "Maintenance",
                        "Post-launch maintenance expectation supplied in a client clarification.",
                        evidence, "Normal"
                    ));
                    hasMaintenance = true;
                }
            }
            // Resolve vague design wording only when the client supplies specifics.
            else if (question.contains("modern") || question.contains("design")
                    || question.contains("reference")) {
                unclear.removeIf(f -> f.title().equalsIgnoreCase("Modern"));
                confirmed.add(new Finding(
                    "C" + id[0]++, "Confirmed", "Design requirements",
                    "Design preferences supplied in a client clarification.", evidence, "Normal"
                ));
            }
        }

        // 9. Generate missing findings and questions.

        if (!hasBudget) {
            addMissing(
                missing, id, "Budget",
                "No budget or price range was stated."
            );

            questions.add(
                "What is the approved budget or expected price range?"
            );
        }

        if (!hasUsers) {
            addMissing(
                missing, id, "Target users",
                "Primary user groups are not clearly identified."
            );

            questions.add(
                "Who are the primary users, and what should each user be able to do?"
            );
        }

        if (!hasDeliverables) {
            addMissing(
                missing, id, "Deliverables",
                "Exact pages, screens or final deliverables are not listed."
            );

            questions.add(
                "Which exact pages, screens or modules must be included in the first release?"
            );
        }

        if (!hasAcceptance) {
            addMissing(
                missing, id, "Acceptance criteria",
                "No measurable conditions for accepting the work are stated."
            );

            questions.add(
                "How will the client measure whether the completed project is successful?"
            );
        }

        if (!hasMaintenance) {
            addMissing(
                missing, id, "Maintenance",
                "Post-launch support expectations are not specified."
            );

            questions.add(
                "Is post-launch maintenance or technical support required?"
            );
        }

        if (!hasTimeline) {
            addMissing(
                missing, id, "Delivery timeline",
                "No specific delivery deadline was identified."
            );

            questions.add(
                "What is the expected delivery date or project deadline?"
            );
        }

        // 10. Generate questions for unclear requirements.

        for (Finding finding : unclear) {

            if (finding.title().equalsIgnoreCase("Modern")) {
                questions.add(
                    "What does 'modern' mean here? Can you share reference websites or design examples?"
                );
            }

            if (finding.title().equalsIgnoreCase("Fast")) {
                questions.add(
                    "What response-time or performance target would count as fast?"
                );
            }

            if (finding.title().equalsIgnoreCase("Secure")) {
                questions.add(
                    "What security requirements or standards must the project follow?"
                );
            }

            if (finding.title().equalsIgnoreCase("User-friendly")) {
                questions.add(
                    "What should make the experience user-friendly for your customers?"
                );
            }
        }

        if (questions.isEmpty()) {
            questions.add(
                "Which requirement is most important for the first release, and how will success be measured?"
            );
        }

        // 11. Generate project title.

        String title;

        if (lower.contains("bakery")) {
            title = "Bakery Website — Project Brief";
        } else if (lower.contains("e-commerce")
                || lower.contains("ecommerce")) {
            title = "E-commerce Project — Project Brief";
        } else if (lower.contains("website")) {
            title = "Website Project — Project Brief";
        } else if (lower.contains("mobile app")) {
            title = "Mobile App — Project Brief";
        } else {
            title = "New Project — Requirement Brief";
        }

        // 12. Generate checklist.

        List<String> checklist = List.of(
            "Confirm scope, users, budget and delivery date with the client",
            "Convert confirmed requirements into user stories and acceptance criteria",
            "Create and review wireframes before implementation",
            "Implement the agreed first-release features",
            "Test acceptance criteria on desktop and mobile",
            "Obtain client review and record requested changes"
        );

        // 13. Calculate project risks from detected findings.

        RiskReport riskReport = buildRiskReport(confirmed, unclear, missing);

        // 14. Generate editable project brief.

        StringBuilder brief = new StringBuilder();

        brief.append("# ").append(title).append("\n\n");

        brief.append("## Original request\n");
        brief.append(text).append("\n\n");

        if (!clarifications.isEmpty()) {
            brief.append("## Client clarification answers\n");
            for (Clarification clarification : clarifications) {
                if (clarification != null && clarification.answer() != null
                        && !clarification.answer().isBlank()) {
                    brief.append("- ")
                        .append(clarification.question() == null
                            ? "Clarification" : clarification.question())
                        .append(" — ")
                        .append(clarification.answer().trim())
                        .append("\n");
                }
            }
            brief.append("\n");
        }

        brief.append("## Confirmed requirements\n");

        if (confirmed.isEmpty()) {
            brief.append("- No specific feature confidently extracted.\n");
        } else {
            for (Finding f : confirmed) {
                brief.append("- ")
                    .append(f.title())
                    .append(" — ")
                    .append(f.evidence())
                    .append("\n");
            }
        }

        brief.append("\n## Unclear requirements\n");

        if (unclear.isEmpty()) {
            brief.append(
                "- No obvious vague terms detected by this rule set.\n"
            );
        } else {
            for (Finding f : unclear) {
                brief.append("- ")
                    .append(f.title())
                    .append(" — ")
                    .append(f.detail())
                    .append("\n");
            }
        }

        brief.append("\n## Missing information\n");

        if (missing.isEmpty()) {
            brief.append(
                "- No missing information detected by this rule set.\n"
            );
        } else {
            for (Finding f : missing) {
                brief.append("- ")
                    .append(f.title())
                    .append(" — ")
                    .append(f.detail())
                    .append("\n");
            }
        }

        brief.append("\n## Questions for the client\n");

        for (String question : questions) {
            brief.append("- ")
                .append(question)
                .append("\n");
        }

        brief.append("\n## Delivery checklist\n");

        for (String item : checklist) {
            brief.append("- [ ] ")
                .append(item)
                .append("\n");
        }

        brief.append("\n## Project risk assessment\n");
        brief.append("- Overall risk score: ")
            .append(riskReport.score())
            .append("/100\n");
        brief.append("- Risk level: ")
            .append(riskReport.level())
            .append("\n");
        brief.append("- Summary: ")
            .append(riskReport.summary())
            .append("\n\n");

        if (riskReport.risks().isEmpty()) {
            brief.append("- No risks detected by the current rule set.\n");
        } else {
            for (RiskItem risk : riskReport.risks()) {
                brief.append("### ")
                    .append(risk.title())
                    .append(" — ")
                    .append(risk.level())
                    .append("\n");
                brief.append("- Category: ")
                    .append(risk.category())
                    .append("\n");
                brief.append("- Reason: ")
                    .append(risk.reason())
                    .append("\n");
                brief.append("- Potential impact: ")
                    .append(risk.impact())
                    .append("\n");
                brief.append("- Recommended action: ")
                    .append(risk.mitigation())
                    .append("\n\n");
            }
        }

        brief.append("""
            \n## Scope note
            This is a draft generated from the supplied text. Client confirmation is required before work is estimated or started.
            """);

        return new Result(
            title,
            confirmed,
            unclear,
            missing,
            questions,
            checklist,
            brief.toString(),
            riskReport
        );
    }


    // Accept dates such as "20 January 2027", "January 20, 2027",
    // "20/01/2027", and measurable durations such as "within 3 weeks".
    private static boolean containsExactTimeline(String value) {
        if (value == null) return false;
        return Pattern.compile(
            "(?i)\\b(?:within\\s+\\d+\\s+(?:days?|weeks?|months?)"
            + "|\\d+\\s+(?:days?|weeks?|months?)\\b"
            + "|\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?"
            + "|\\d{1,2}\\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)(?:\\s+\\d{4})?"
            + "|(?:january|february|march|april|may|june|july|august|september|october|november|december)\\s+\\d{1,2}(?:,?\\s+\\d{4})?)\\b"
        ).matcher(value).find();
    }

    private static boolean containsRelativeTimeline(String value) {
        if (value == null) return false;
        return Pattern.compile(
            "(?i)\\b(?:before|by|within|in)\\s+(?:the\\s+)?"
            + "(?:next|coming)\\s+(?:day|week|month|quarter|year)s?\\b"
            + "|\\b(?:next|coming)\\s+(?:week|month|quarter|year)\\b"
            + "|\\b(?:asap|as soon as possible)\\b"
        ).matcher(value).find();
    }

    // Split a comma/semicolon/"and" separated page or screen list into
    // separate deliverable records, without mixing it with feature detection.
    private static List<String> splitDeliverables(String answer) {
        if (answer == null || answer.isBlank()) return List.of();
        String normalized = answer.replaceAll("(?i)\\s+and\\s+", ",");
        String[] parts = normalized.split("[,;\\n]+");
        List<String> result = new ArrayList<>();
        for (String part : parts) {
            String item = part.trim().replaceAll("^[•\\-*\\s]+", "")
                .replaceAll("[.]+$", "").trim();
            if (!item.isEmpty()) result.add(item);
        }
        return result;
    }

    // Rule-based project risk assessment. Points are weighted indicators,
    // not probabilities of project failure.

    private static RiskReport buildRiskReport(
        List<Finding> confirmed,
        List<Finding> unclear,
        List<Finding> missing
    ) {
        List<RiskItem> risks = new ArrayList<>();
        int score = 0;

        for (Finding finding : missing) {
            String key = finding.title().toLowerCase(Locale.ROOT);
            int points;
            String category;
            String impact;
            String mitigation;

            switch (key) {
                case "budget" -> {
                    points = 14;
                    category = "Budget";
                    impact = "Uncontrolled costs or disagreement about project affordability.";
                    mitigation = "Agree on a budget range, payment milestones and change-request costs.";
                }
                case "deliverables" -> {
                    points = 18;
                    category = "Scope";
                    impact = "The client and development team may disagree about what must be delivered.";
                    mitigation = "List the exact pages, features, screens and final deliverables.";
                }
                case "acceptance criteria" -> {
                    points = 18;
                    category = "Quality";
                    impact = "The team may finish development without a shared definition of success.";
                    mitigation = "Write measurable acceptance criteria and review them with the client.";
                }
                case "delivery timeline" -> {
                    points = 14;
                    category = "Timeline";
                    impact = "Unclear deadlines can cause scheduling conflicts and delayed delivery.";
                    mitigation = "Agree on a target date, milestones and review deadlines.";
                }
                case "maintenance" -> {
                    points = 8;
                    category = "Operational";
                    impact = "Post-launch responsibilities and support expectations may be disputed.";
                    mitigation = "Define the maintenance period, support scope and ownership.";
                }
                default -> {
                    points = 8;
                    category = "Requirements";
                    impact = "An unresolved requirement may create rework.";
                    mitigation = "Clarify this requirement with the client before development.";
                }
            }

            risks.add(new RiskItem(
                category, riskLevel(points), finding.title(),
                finding.detail(), impact, mitigation, points
            ));
            score += points;
        }

        for (Finding finding : unclear) {
            String title = finding.title();
            int points = 10;
            String category = "Requirement ambiguity";
            String impact = "Different interpretations may lead to incorrect implementation.";
            String mitigation = "Ask the client for a specific example or measurable requirement.";

            if (title.equalsIgnoreCase("Modern")) {
                category = "UX and design";
                impact = "The delivered design may not match the client's expectations.";
                mitigation = "Request reference websites, brand guidelines and design approval.";
            } else if (title.equalsIgnoreCase("Fast")) {
                points = 12;
                category = "Performance";
                impact = "Performance expectations may not be measurable or testable.";
                mitigation = "Agree on measurable page-load and response-time targets.";
            } else if (title.equalsIgnoreCase("Secure")) {
                points = 15;
                category = "Security";
                impact = "Important security expectations may be overlooked.";
                mitigation = "Document authentication, authorization and data-protection requirements.";
            } else if (title.equalsIgnoreCase("User-friendly")) {
                category = "UX and usability";
                impact = "The user experience may not match the intended users' needs.";
                mitigation = "Define key user journeys and validate them with representative users.";
            } else if (title.equalsIgnoreCase("Delivery timeline")) {
                points = 8;
                category = "Timeline clarity";
                impact = "A relative deadline can be interpreted differently, making planning and milestone commitments uncertain.";
                mitigation = "Confirm the exact calendar deadline, time zone and intermediate milestones with the client.";
            }

            risks.add(new RiskItem(
                category, riskLevel(points), title, finding.detail(),
                impact, mitigation, points
            ));
            score += points;
        }

        // A payment feature can be confirmed while gateway and transaction
        // details remain unspecified. Flag that integration decision separately.
        boolean paymentMentioned = confirmed.stream().anyMatch(f ->
            f.title().toLowerCase(Locale.ROOT).contains("payment"));
        boolean paymentAlreadyRisked = risks.stream().anyMatch(r ->
            r.title().toLowerCase(Locale.ROOT).contains("payment"));

        if (paymentMentioned && !paymentAlreadyRisked) {
            int points = 12;
            risks.add(new RiskItem(
                "Technical integration", riskLevel(points),
                "Payment integration details", 
                "Payment is mentioned, but the payment provider and transaction flow are not specified.",
                "The chosen payment method may not meet the client's operational or customer needs.",
                "Confirm payment methods, gateway, transaction flow, refunds and failure handling.",
                points
            ));
            score += points;
        }

        score = Math.min(score, 100);
        String level = score >= 70 ? "High" : score >= 35 ? "Medium" : "Low";
        String summary = score >= 70
            ? "Several important project decisions remain unresolved. Clarify them before development."
            : score >= 35
                ? "Some project risks need attention before implementation."
                : "Few requirement risks were detected by the current rule set.";

        return new RiskReport(score, level, summary, risks);
    }

    private static String riskLevel(int points) {
        if (points >= 15) return "High";
        if (points >= 10) return "Medium";
        return "Low";
    }

    // Helper: Add a missing requirement.

    private static void addMissing(
        List<Finding> missing,
        int[] id,
        String title,
        String detail
    ) {
        missing.add(new Finding(
            "M" + id[0]++,
            "Missing",
            title,
            detail,
            "No supporting statement found in the submitted request.",
            "Normal"
        ));
    }

    // Helper: Capitalize text.

    private static String cap(String value) {
        return value.substring(0, 1).toUpperCase(Locale.ROOT)
            + value.substring(1);
    }

    // Helper: Extract original evidence.

    private static String quote(
        String text,
        int start,
        int end
    ) {
        int left = start;
        int right = end;

        while (left > 0) {
            char ch = text.charAt(left - 1);
            if (ch == '.' || ch == '!' || ch == '?' || ch == '\n' || ch == '\r') {
                break;
            }
            left--;
        }

        while (right < text.length()) {
            char ch = text.charAt(right);
            if (ch == '.' || ch == '!' || ch == '?' || ch == '\n' || ch == '\r') {
                if (ch == '.' || ch == '!' || ch == '?') right++;
                break;
            }
            right++;
        }

        return "“" + text.substring(left, right).trim() + "”";
    }
}
