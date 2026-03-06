export type LeadScore = "hot" | "warm" | "cold";

type ScoreLeadInput = {
  timelineDays: number | null;
  preApproved: boolean | null;
};

export function scoreLead(input: ScoreLeadInput): LeadScore {
  const timeline = input.timelineDays;
  const preApproved = input.preApproved === true;

  // HOT: timeline < 60 days and pre-approved.
  if (timeline !== null && timeline < 60 && preApproved) {
    return "hot";
  }

  // WARM: timeline between 2 and 6 months.
  if (timeline !== null && timeline >= 60 && timeline <= 180) {
    return "warm";
  }

  // COLD: fallback (including no financing / browsing / unknown).
  return "cold";
}
