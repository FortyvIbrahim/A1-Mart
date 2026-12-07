const DAY_ALIASES = {
  "1": 1,
  sun: 1,
  sunday: 1,
  "2": 2,
  mon: 2,
  monday: 2,
  "3": 3,
  tue: 3,
  tues: 3,
  tuesday: 3,
  "4": 4,
  wed: 4,
  wednesday: 4,
  "5": 5,
  thu: 5,
  thur: 5,
  thurs: 5,
  thursday: 5,
  "6": 6,
  fri: 6,
  friday: 6,
  "7": 7,
  sat: 7,
  saturday: 7,
};

const CLEAR_ALIASES = new Set(["unset", "none", "clear", "nil"]);

export const EMPLOYEE_IMPORT_TARGET_COLUMNS = [
  { key: "employee_code", label: "Employee Code", required: true, suggestedKey: "Employee Code", type: "string" },
  { key: "employee_name", label: "Employee Name", suggestedKey: "Employee Name", type: "string" },
  { key: "designation", label: "Designation", suggestedKey: "Designation", type: "string" },
  { key: "branch", label: "Branch", suggestedKey: "Branch", type: "string" },
  { key: "department", label: "Department", suggestedKey: "Department", type: "string" },
  { key: "section", label: "Section", suggestedKey: "Section", type: "string" },
  { key: "rest_day", label: "Rest Day", suggestedKey: "Rest Day", type: "string" },
  { key: "mobile_number", label: "Mobile Number", suggestedKey: "Mobile", type: "string" },
  { key: "gender", label: "Gender", suggestedKey: "Gender", type: "string" },
  { key: "email_id", label: "Email", suggestedKey: "Email", type: "string" },
  { key: "religion", label: "Religion", suggestedKey: "Religion", type: "string" },
  { key: "marital_status", label: "Marital Status", suggestedKey: "Marital Status", type: "string" },
  { key: "birthdate", label: "Birthdate", suggestedKey: "Birthdate", type: "date" },
  { key: "confirmation_date", label: "Confirmation Date", suggestedKey: "Confirmation Date", type: "date" },
  { key: "account_no", label: "Account No", suggestedKey: "Account No", type: "string" },
  { key: "ifsc_code", label: "IFSC Code", suggestedKey: "IFSC Code", type: "string" },
  { key: "pf_uan", label: "PF UAN", suggestedKey: "PF UAN", type: "string" },
  { key: "buyer_alias", label: "Buyer Alias", suggestedKey: "Buyer Alias", type: "string" },
  { key: "employee_category", label: "Category", suggestedKey: "Category", type: "string" },
  { key: "incentive_type", label: "Incentive Type", suggestedKey: "Incentive Type", type: "string" },
  { key: "part_time", label: "Part Time", suggestedKey: "Part Time", type: "string" },
  { key: "terminated", label: "Status / Terminated", suggestedKey: "Status", type: "string" },
];

export const EMPLOYEE_IMPORT_SAMPLE_ROWS = [
  {
    "Employee Code": "EMP001",
    "Employee Name": "Sample Employee",
    Designation: "Cashier",
    Branch: "A1MART-SARON",
    Department: "Sales",
    Section: "Billing",
    "Rest Day": "Sunday",
    Mobile: "9876543210",
    Gender: "Male",
    Email: "sample@example.com",
    Religion: "Hindu",
    "Marital Status": "Single",
  },
];

function cleanText(val) {
  if (val == null) return null;
  const s = String(val).trim();
  return s === "" ? null : s;
}

function normalizeLookupKey(val) {
  return String(val ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function parseRestDayValue(raw) {
  const s = cleanText(raw);
  if (s === null || s === "-") return { valid: true, provided: false, value: null };
  const key = normalizeLookupKey(s);
  if (CLEAR_ALIASES.has(key)) return { valid: true, provided: true, value: null };
  if (DAY_ALIASES[key] != null) return { valid: true, provided: true, value: DAY_ALIASES[key] };
  return {
    valid: false,
    error: `Invalid Rest Day "${s}" (use Sunday-Saturday or 1-7)`,
  };
}

export function parseGenderValue(raw) {
  const s = cleanText(raw);
  if (!s) return { valid: true, value: null };
  const k = normalizeLookupKey(s);
  if (k === "m" || k === "male") return { valid: true, value: "M" };
  if (k === "f" || k === "female") return { valid: true, value: "F" };
  if (k === "o" || k === "other") return { valid: true, value: "O" };
  return { valid: false, error: `Invalid Gender "${s}" (use M/F/O or Male/Female/Other)` };
}

export function parseMaritalStatusValue(raw) {
  const s = cleanText(raw);
  if (!s) return { valid: true, value: null };
  const k = normalizeLookupKey(s);
  if (k === "s" || k === "single") return { valid: true, value: "S" };
  if (k === "m" || k === "married") return { valid: true, value: "M" };
  return { valid: false, error: `Invalid Marital Status "${s}" (use S/M or Single/Married)` };
}

export function parseReligionValue(raw) {
  const s = cleanText(raw);
  if (!s) return { valid: true, value: null };
  const k = normalizeLookupKey(s);
  if (k.includes("hind")) return { valid: true, value: "hindu" };
  if (k.includes("muslim") || k.includes("islam")) return { valid: true, value: "muslim" };
  if (k.includes("christ")) return { valid: true, value: "christian" };
  return { valid: false, error: `Invalid Religion "${s}" (use Hindu, Muslim, or Christian)` };
}

export function parseBooleanStatus(raw, { trueTokens = [], falseTokens = [] } = {}) {
  const s = cleanText(raw);
  if (s === null) return undefined;
  const k = normalizeLookupKey(s);
  if (["yes", "true", "1", ...trueTokens].includes(k)) return true;
  if (["no", "false", "0", ...falseTokens].includes(k)) return false;
  return undefined;
}

function buildLookup(items = [], idKey, labelKeys = []) {
  const map = new Map();
  items.forEach((item) => {
    const id = item?.[idKey];
    if (id == null) return;
    map.set(String(id).trim().toLowerCase(), id);
    labelKeys.forEach((lk) => {
      const val = item?.[lk];
      if (val != null && String(val).trim() !== "") {
        const k = normalizeLookupKey(val);
        map.set(k, id);
        // Handle "A1 MART" vs "A1MART" spacing differences
        map.set(k.replace(/a1\s+mart/g, "a1mart"), id);
      }
    });
  });
  return map;
}

function resolveLookupId(raw, map, label) {
  const s = cleanText(raw);
  if (!s) return { valid: true, value: undefined };
  const k = normalizeLookupKey(s);
  const direct = map.get(k) ?? map.get(k.replace(/a1\s+mart/g, "a1mart"));
  if (direct != null) return { valid: true, value: Number(direct) };
  return { valid: false, error: `Unknown ${label} "${s}"` };
}

function toIsoDate(raw) {
  if (raw == null || raw === "") return undefined;
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10);
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10);
}

/**
 * Normalizes mapped spreadsheet rows into `POST /employees/import` payloads
 * while resolving Branch, Designation, Department, Section, and Rest Day values.
 */
export function buildEmployeeImportPayload(
  mappedRows = [],
  { branches = [], designations = [], departments = [], sections = [] } = {}
) {
  const branchMap = buildLookup(branches, "branch_id", ["branch_name", "branch_code"]);
  const designationMap = buildLookup(designations, "designation_id", ["designation_name"]);
  const departmentMap = buildLookup(departments, "department_id", ["department_name"]);
  const sectionMap = buildLookup(sections, "section_id", ["section_name", "section_code"]);

  const payload = [];
  const errors = [];

  mappedRows.forEach((row, index) => {
    const rowNum = index + 1;
    const code = cleanText(row.employee_code);
    if (!code) {
      errors.push(`Row ${rowNum}: Employee Code is required`);
      return;
    }

    const rowErrors = [];
    const desRes = resolveLookupId(row.designation, designationMap, "Designation");
    if (!desRes.valid) rowErrors.push(desRes.error);

    const branchRes = resolveLookupId(row.branch, branchMap, "Branch");
    if (!branchRes.valid) rowErrors.push(branchRes.error);

    const deptRes = resolveLookupId(row.department, departmentMap, "Department");
    if (!deptRes.valid) rowErrors.push(deptRes.error);

    const secRes = resolveLookupId(row.section, sectionMap, "Section");
    if (!secRes.valid) rowErrors.push(secRes.error);

    const restRes = parseRestDayValue(row.rest_day);
    if (!restRes.valid) rowErrors.push(restRes.error);

    const genderRes = parseGenderValue(row.gender);
    if (!genderRes.valid) rowErrors.push(genderRes.error);

    const maritalRes = parseMaritalStatusValue(row.marital_status);
    if (!maritalRes.valid) rowErrors.push(maritalRes.error);

    const religionRes = parseReligionValue(row.religion);
    if (!religionRes.valid) rowErrors.push(religionRes.error);

    if (rowErrors.length > 0) {
      errors.push(`Row ${rowNum} (${code}): ${rowErrors.join(", ")}`);
      return;
    }

    const mobileStr = cleanText(row.mobile_number);
    const mobileDigits = mobileStr ? mobileStr.replace(/\D/g, "") : null;
    const mobileNumber =
      mobileDigits && /^\d+$/.test(mobileDigits) ? Number(mobileDigits) : undefined;

    const record = { employee_code: code };
    const setIfDefined = (key, val) => {
      if (val !== undefined && val !== null) record[key] = val;
    };

    setIfDefined("employee_name", cleanText(row.employee_name));
    setIfDefined("designation_id", desRes.value);
    setIfDefined("branch_id", branchRes.value);
    setIfDefined("department_id", deptRes.value);
    setIfDefined("section_id", secRes.value);
    if (restRes.provided) record.rest_day = restRes.value;
    setIfDefined("mobile_number", mobileNumber);
    setIfDefined("gender", genderRes.value);
    setIfDefined("email_id", cleanText(row.email_id));
    setIfDefined("religion", religionRes.value);
    setIfDefined("marital_status", maritalRes.value);
    setIfDefined("birthdate", toIsoDate(row.birthdate));
    setIfDefined("confirmation_date", toIsoDate(row.confirmation_date));
    setIfDefined("account_no", cleanText(row.account_no));
    setIfDefined("ifsc_code", cleanText(row.ifsc_code));
    setIfDefined("pf_uan", cleanText(row.pf_uan));
    setIfDefined("buyer_alias", cleanText(row.buyer_alias));
    setIfDefined("employee_category", cleanText(row.employee_category));
    setIfDefined("incentive_type", cleanText(row.incentive_type));

    const partTime = parseBooleanStatus(row.part_time);
    if (partTime !== undefined) record.part_time = partTime;

    const terminated = parseBooleanStatus(row.terminated, {
      trueTokens: ["terminated", "inactive"],
      falseTokens: ["active"],
    });
    if (terminated !== undefined) record.terminated = terminated;

    payload.push(record);
  });

  return { payload, errors };
}
