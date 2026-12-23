"""100-point scoring. A dimension without evidence is unknown, never guessed."""

WEIGHTS = {"demand": 15, "intent": 15, "monetization": 25, "competition_gap": 15,
           "content_simplicity": 10, "automation": 10, "growth": 5, "evidence_confidence": 5}

PENALTIES = {"unverified_program": 10, "unsupported_payout_region": 25, "high_production_cost": 8,
             "excessive_competition": 8, "ip_risk": 10, "platform_policy_risk": 10,
             "high_refund_rate": 6, "unverifiable_claims": 10}


def score(ratings, risks, evidence_ids, weights=WEIGHTS):
    """ratings: {dimension: {"value": 0-10, "evidence": [ids]}}.

    Returns low (unknowns count as 0) and high (unknowns count as 10).
    A rating with no existing evidence behind it is treated as unknown.
    """
    known, unknown, breakdown = 0.0, 0.0, {}
    for name, weight in weights.items():
        rating = ratings.get(name)
        if rating and rating.get("evidence") and set(rating["evidence"]) <= set(evidence_ids):
            if not 0 <= rating["value"] <= 10:
                raise ValueError(f"{name} rating must be 0-10")
            breakdown[name] = weight * rating["value"] / 10
            known += breakdown[name]
        else:
            breakdown[name] = None
            unknown += weight
    bad = set(risks) - set(PENALTIES)
    if bad:
        raise ValueError(f"unknown risks: {sorted(bad)}")
    penalty = sum(PENALTIES[r] for r in set(risks))
    return {"low": max(0.0, known - penalty), "high": max(0.0, known + unknown - penalty),
            "complete": unknown == 0, "penalty": penalty, "breakdown": breakdown}
