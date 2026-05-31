def predict_health(glucose, hb, cholesterol):

    report = []

    # Glucose
    if glucose < 70:
        report.append("Low Glucose (Hypoglycemia)")
    elif glucose <= 110:
        report.append("Normal Glucose")
    else:
        report.append("High Glucose (Diabetes Risk)")

    # Hemoglobin
    if hb < 10:
        report.append("Low Hemoglobin (Anemia)")
    elif hb <= 15:
        report.append("Normal Hemoglobin")
    else:
        report.append("High Hemoglobin")

    # Cholesterol
    if cholesterol < 150:
        report.append("Low Cholesterol")
    elif cholesterol <= 200:
        report.append("Normal Cholesterol")
    else:
        report.append("High Cholesterol (Heart Risk)")

    result = " | ".join(report)
    return f"AI Prediction: {result}"


def predict_verdict(glucose, hb, cholesterol):
    """Return a concise verdict string based on ranges.

    - 'Healthy' when all three measurements are within normal ranges.
    - Otherwise returns a comma-separated list of issues.
    """
    issues = []

    # Glucose
    if glucose < 70:
        issues.append("Hypoglycemia")
    elif glucose <= 110:
        pass
    else:
        issues.append("Diabetes risk")

    # Hemoglobin
    if hb < 10:
        issues.append("Anemia")
    elif hb <= 15:
        pass
    else:
        issues.append("High hemoglobin")

    # Cholesterol
    if cholesterol < 150:
        pass
    elif cholesterol <= 200:
        pass
    else:
        issues.append("Heart risk")

    if not issues:
        return "Healthy"

    return issues[0] + (", " + ", ".join(issues[1:]) if len(issues) > 1 else "")