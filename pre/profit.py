"""Unit economics. Every input is an assumption until replaced by a measurement."""

DRIVERS = ("impressions", "outbound_ctr", "merchant_ctr", "conversion_rate", "commission_usd")
COSTS = ("reversal_rate", "fee_rate", "content_cost_usd", "infra_cost_usd")


def complete(inputs):
    return all(k in inputs for k in DRIVERS + COSTS)


def project(inputs):
    """Monthly figures. eligible traffic = impressions x outbound CTR."""
    visitors = inputs["impressions"] * inputs["outbound_ctr"]
    sales = visitors * inputs["merchant_ctr"] * inputs["conversion_rate"]
    gross = sales * inputs["commission_usd"]
    kept = gross * (1 - inputs["reversal_rate"]) * (1 - inputs["fee_rate"])
    fixed = inputs["content_cost_usd"] + inputs["infra_cost_usd"]
    per_impression = kept / inputs["impressions"] if inputs["impressions"] else 0
    return {"gross_usd": gross, "net_usd": kept - fixed,
            "rpm_impressions_usd": per_impression * 1000,
            "breakeven_impressions": fixed / per_impression if per_impression else None}


def scenarios(inputs, spread=0.5):
    out = {}
    for name, factor in (("conservative", 1 - spread), ("base", 1.0), ("optimistic", 1 + spread)):
        changed = dict(inputs)
        for key in ("outbound_ctr", "conversion_rate", "commission_usd"):
            changed[key] = inputs[key] * factor
        out[name] = project(changed)
    return out


def sensitivity(inputs, spread=0.5):
    """Net profit when one assumption at a time moves against the business."""
    out = {}
    for key in ("outbound_ctr", "merchant_ctr", "conversion_rate", "commission_usd"):
        out[key] = project({**inputs, key: inputs[key] * (1 - spread)})["net_usd"]
    out["content_cost_usd"] = project(
        {**inputs, "content_cost_usd": inputs["content_cost_usd"] * (1 + spread)})["net_usd"]
    return out
