const BRANCH_CODES: Record<string, { short: string; name: string }> = {
  BEC: { short: "ECE", name: "Electronics & Communication" },
  DEC: { short: "ECE", name: "Electronics & Communication (Dual)" },
  BCS: { short: "CSE", name: "Computer Science & Engineering" },
  DCS: { short: "CSE", name: "Computer Science & Engineering (Dual)" },
  BME: { short: "ME", name: "Mechanical Engineering" },
  BCE: { short: "CE", name: "Civil Engineering" },
  BEE: { short: "EE", name: "Electrical Engineering" },
  BAR: { short: "Arch", name: "Architecture" },
  BMA: { short: "MnC", name: "Mathematics & Computing" },
  BMS: { short: "MSME", name: "Materials Science & Engineering" },
  BPH: { short: "Physics", name: "Physics" },
  BCH: { short: "Chemical", name: "Chemical Engineering" },
};

export function describeRoll(roll: string | null | undefined) {
  if (!roll) return null;
  const m = roll.toUpperCase().match(/^(\d{2})([A-Z]{2,3})(\d+)$/);
  if (!m) return null;
  const code = m[2];
  const branch = BRANCH_CODES[code] ?? { short: code, name: code };
  return {
    code,
    branch,
    year: `20${m[1]}`,
  };
}

export function branchYearLabel(roll: string | null | undefined) {
  const info = describeRoll(roll);
  if (!info) return null;
  return `${info.branch.short} · ${info.year}`;
}